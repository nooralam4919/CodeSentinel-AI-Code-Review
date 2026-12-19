import prisma from "../lib/prisma.js";
import { EmbeddingService }   from "./Embedding.service.js";
import { vectorSearch }       from "../utils/vectorSearch.js";
import { llmCallTogetHumanAns } from "./LLMCalling.service.js";

type PrPayload = {
    repoFullName: string;
    pullNumber:   number;
    headSha:      string;
    baseRef:      string;
    headRef:      string;
    repoCloneUrl: string;
};

type ChangedFile = {
    filename: string;
    status:   string;
    patch?:   string;   // the git diff for this file
};


// ── Step 1: Get the list of changed files in the PR ────────────────
async function getPrChangedFiles(
    repoFullName: string,
    pullNumber:   number,
    accessToken:  string
): Promise<ChangedFile[]> {

    const url = `https://api.github.com/repos/${repoFullName}/pulls/${pullNumber}/files`;

    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept:        "application/vnd.github+json",
        },
    });

    if (!response.ok) {
        throw new Error(`GitHub API error fetching PR files: ${response.status}`);
    }

    return response.json();
}


// ── Step 2: Post a comment on the PR ──────────────────────────────


async function postPrComment(
    repoFullName: string,
    pullNumber: number,
    accessToken: string,
    body: string
): Promise<void> {
    const url = `https://api.github.com/repos/${repoFullName}/issues/${pullNumber}/comments`;

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: "application/vnd.github+json",
                "Content-Type": "application/json",
                "X-GitHub-Api-Version": "2022-11-28",
            },
            body: JSON.stringify({ body }),
        });

        const responseBody = await response.text();

        if (!response.ok) {
            throw new Error(
                `GitHub comment API failed: ${response.status} ${response.statusText} - ${responseBody}`
            );
        }

        console.log(`PR #${pullNumber} comment posted successfully.`);
    } catch (error: any) {
        console.error("Failed to post PR comment:", {
            message: error.message,
            cause: error.cause,
        });

        throw error;
    }
}


// ── Step 3: Format findings into a readable PR comment ────────────
function formatPrComment(
    findings: { severity: string; title: string; filePath: string; lineNumber: number | null; recommendation: string }[]
): string {

    if (findings.length === 0) {
        return [
            "## ✅ CodeSentinel Review",
            "",
            "No security issues found in the changed files.",
            "",
            "*Powered by CodeSentinel AI*",
        ].join("\n");
    }

    const severityIcon: Record<string, string> = {
        CRITICAL: "🔴",
        HIGH:     "🟠",
        MEDIUM:   "🟡",
        LOW:      "🔵",
    };

    const lines = [
        "## 🔒 CodeSentinel Security Review",
        "",
        `Found **${findings.length}** issue${findings.length > 1 ? "s" : ""} in the changed files.`,
        "",
    ];

    for (const f of findings) {
        const icon = severityIcon[f.severity] ?? "⚪";
        lines.push(`### ${icon} ${f.severity} — ${f.title}`);
        lines.push(`**File:** \`${f.filePath}\`` + (f.lineNumber ? ` · Line ${f.lineNumber}` : ""));
        lines.push("");
        lines.push(`**Recommendation:** ${f.recommendation}`);
        lines.push("");
        lines.push("---");
        lines.push("");
    }

    lines.push("*Powered by CodeSentinel AI*");

    return lines.join("\n");
}


// ── Main: orchestrate the full PR review ──────────────────────────
export async function handlePullRequestWebhook(payload: PrPayload): Promise<void> {

    const { repoFullName, pullNumber, headSha, repoCloneUrl } = payload;

    console.log(`Starting PR review: ${repoFullName}#${pullNumber}`);

    // Find the project in the database using the clone URL
    const project = await prisma.project.findFirst({
        where: { repositoryUrl: repoCloneUrl },
        include: {
            owner: {
                include: { githubAccount: true },
            },
        },
    });

    if (!project) {
        console.log("No project found for repo:", repoCloneUrl, "— skipping webhook");
        return;
    }

    const accessToken = project.owner.githubAccount?.accessToken;

    if (!accessToken) {
        console.log("No GitHub access token for project owner — skipping webhook");
        return;
    }

    // Create a scan record for this PR review
    const scan = await prisma.scan.create({
        data: {
            projectId: project.id,
            userId:    project.ownerId,
            type:      "WEBHOOK",
            status:    "RUNNING",
            branch:    payload.headRef,
            commitHash: headSha,
        },
    });

    console.log("Scan created:", scan.id);

    try {
        // Get only the files changed in this PR
        const changedFiles = await getPrChangedFiles(repoFullName, pullNumber, accessToken);

        // Only review files that were added or modified (not deleted)
        const filesToReview = changedFiles.filter(
            (f) => f.status !== "removed" && f.patch
        );

        console.log(`Changed files to review: ${filesToReview.length}`);

        if (filesToReview.length === 0) {
            await prisma.scan.update({
                where: { id: scan.id },
                data:  { status: "COMPLETED", completedAt: new Date() },
            });
            await postPrComment(repoFullName, pullNumber, accessToken,
                "## ✅ CodeSentinel Review\n\nNo reviewable file changes found in this PR."
            );
            return;
        }

        // Build context from the git diff patches of changed files.
        // We use the patch (diff) instead of full file content because:
        // 1. It's available immediately without cloning
        // 2. It focuses the review on exactly what changed
        const context = filesToReview
            .map((f) => `// File: ${f.filename}\n${f.patch}`)
            .join("\n\n---\n\n");

        // Embed the review question to find relevant existing code context
        const question = `Review the following code changes for security vulnerabilities, bugs, and logic errors:\n\n${context.slice(0, 3000)}`;

        const embedding = await EmbeddingService([question]);
        const queryVector = embedding[0];

        // Search the existing vector store for related code context
        const relatedChunks = await vectorSearch(queryVector, 5, project.id);

        const existingContext = relatedChunks
            .map((c) => c.content)
            .join("\n\n");

        // Combine diff context with related existing code for better review
        const fullContext = `${context}\n\n--- Related existing code ---\n\n${existingContext}`;

        // Ask the LLM to review the changes
        const llmResponse = await llmCallTogetHumanAns(
            "Analyze these code changes for: 1) Security vulnerabilities 2) Logic bugs 3) Missing error handling. For each issue found, state the file, severity (CRITICAL/HIGH/MEDIUM/LOW), and a concrete fix.",
            fullContext
        );

        const reviewAnswer: string = llmResponse?.answer ?? llmResponse?.data?.answer ?? String(llmResponse);

        // Parse the LLM response into structured findings.
        // We save one finding per changed file that had issues.
        const savedFindings: { severity: string; title: string; filePath: string; lineNumber: number | null; recommendation: string }[] = [];

        for (const file of filesToReview) {
            // Check if the LLM mentioned this file
            if (!reviewAnswer.toLowerCase().includes(file.filename.toLowerCase())) continue;

            const finding = await prisma.finding.create({
                data: {
                    scanId:         scan.id,
                    ruleId:         "AI_REVIEW",
                    ruleName:       "AI Security Review",
                    severity:       "MEDIUM",    // default — LLM analysis is in description
                    status:         "OPEN",
                    title:          `AI review finding in ${file.filename}`,
                    filePath:       file.filename,
                    description:    reviewAnswer.slice(0, 1000),
                    recommendation: reviewAnswer.slice(0, 500),
                },
            });

            savedFindings.push({
                severity:       finding.severity,
                title:          finding.title,
                filePath:       finding.filePath,
                lineNumber:     finding.lineNumber,
                recommendation: finding.recommendation ?? "",
            });
        }

        console.log(`Saved ${savedFindings.length} findings for scan ${scan.id}`);

        // Mark scan complete
        await prisma.scan.update({
            where: { id: scan.id },
            data: {
                status:        "COMPLETED",
                completedAt:   new Date(),
                totalFiles:    filesToReview.length,
                scannedFiles:  filesToReview.length,
                totalFindings: savedFindings.length,
            },
        });

        // Post the review comment on the PR
        const comment = formatPrComment(savedFindings);
        await postPrComment(repoFullName, pullNumber, accessToken, comment);

    } catch (error: any) {
        console.error("PR review failed:", error.message);

        await prisma.scan.update({
            where: { id: scan.id },
            data:  { status: "FAILED", errorMessage: error.message },
        }).catch(() => {});
    }
}
