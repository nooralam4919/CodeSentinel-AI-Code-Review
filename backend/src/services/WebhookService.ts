
import prisma from "../lib/prisma.js";
import { EmbeddingService } from "./Embedding.service.js";
import { vectorSearch } from "../utils/vectorSearch.js";
import { llmCallTogetHumanAns } from "./LLMCalling.service.js";

type PrPayload = {
  repoFullName: string;
  pullNumber: number;
  headSha: string;
  baseRef: string;
  headRef: string;
  repoCloneUrl: string;
};

type ChangedFile = {
  filename: string;
  status: string;
  patch?: string;
};

type AIReviewFinding = {
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  title: string;
  filePath: string;
  lineNumber: number | null;
  description: string;
  codeSnippet: string | null;
  recommendation: string;
};

const VALID_SEVERITIES = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
] as const;

// ─────────────────────────────────────────────────────────────
// STEP 1: FETCH CHANGED FILES FROM GITHUB
// ─────────────────────────────────────────────────────────────

async function getPrChangedFiles(
  repoFullName: string,
  pullNumber: number,
  accessToken: string,
): Promise<ChangedFile[]> {
  const url = `https://api.github.com/repos/${repoFullName}/pulls/${pullNumber}/files?per_page=100`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(
      `GitHub API error fetching PR files: ${response.status} ${error}`,
    );
  }

  return response.json();
}

// ─────────────────────────────────────────────────────────────
// STEP 2: POST REVIEW COMMENT ON GITHUB
// ─────────────────────────────────────────────────────────────

async function postPrComment(
  repoFullName: string,
  pullNumber: number,
  accessToken: string,
  body: string,
): Promise<void> {
  const url = `https://api.github.com/repos/${repoFullName}/issues/${pullNumber}/comments`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ body }),
  });

  if (!response.ok) {
    const error = await response.text();

    throw new Error(
      `Failed to post GitHub PR comment: ${response.status} ${error}`,
    );
  }

  console.log("GitHub PR comment posted successfully");
}

// ─────────────────────────────────────────────────────────────
// STEP 3: EXTRACT LLM RESPONSE
// ─────────────────────────────────────────────────────────────

function getLLMAnswer(response: any): string {
  const possibleAnswers = [
    response?.answer,
    response?.data?.answer,
    response?.data?.response,
    response?.response,
    response?.data,
  ];

  for (const answer of possibleAnswers) {
    if (typeof answer === "string" && answer.trim()) {
      return answer.trim();
    }
  }

  throw new Error(
    "LLM returned an empty or unsupported response format.",
  );
}

// ─────────────────────────────────────────────────────────────
// STEP 4: PARSE JSON RESPONSE
// ─────────────────────────────────────────────────────────────


function extractJson(text: string): unknown {
  const cleaned = text
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  const start = cleaned.indexOf("{");

  if (start === -1) {
    throw new Error("LLM response does not contain JSON.");
  }

  // Detect incomplete JSON instead of silently treating it
  // as an empty findings array.
  let depth = 0;
  let insideString = false;
  let escaped = false;
  let end = -1;

  for (let i = start; i < cleaned.length; i++) {
    const char = cleaned[i];

    if (insideString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        insideString = false;
      }
      continue;
    }

    if (char === '"') {
      insideString = true;
    } else if (char === "{") {
      depth++;
    } else if (char === "}") {
      depth--;

      if (depth === 0) {
        end = i;
        break;
      }
    }
  }

  if (end === -1) {
    throw new Error(
      `LLM returned incomplete JSON. Response length: ${cleaned.length}`,
    );
  }

  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch (error) {
    throw new Error(
      `Invalid LLM JSON: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
}


// ─────────────────────────────────────────────────────────────
// STEP 5: VALIDATE AND NORMALIZE FINDINGS
// ─────────────────────────────────────────────────────────────

function parseAIReview(
  answer: string,
  changedFiles: ChangedFile[],
): AIReviewFinding[] {
  const parsed = extractJson(answer) as {
    findings?: unknown;
  };

  if (
    !parsed ||
    typeof parsed !== "object" ||
    !Array.isArray(parsed.findings)
  ) {
    throw new Error(
      "Invalid LLM response: expected a findings array.",
    );
  }

  const allowedFiles = new Set(
    changedFiles.map((file) => file.filename),
  );

  const findings: AIReviewFinding[] = [];

  for (const item of parsed.findings) {
    if (!item || typeof item !== "object") {
      continue;
    }

    const finding = item as Record<string, unknown>;

    const severity =
      typeof finding.severity === "string"
        ? finding.severity.toUpperCase()
        : "";

    if (
      !VALID_SEVERITIES.includes(
        severity as (typeof VALID_SEVERITIES)[number],
      )
    ) {
      continue;
    }

    if (
      typeof finding.title !== "string" ||
      typeof finding.filePath !== "string" ||
      typeof finding.description !== "string" ||
      typeof finding.recommendation !== "string"
    ) {
      continue;
    }

    // Only accept findings belonging to actual changed files.
    if (!allowedFiles.has(finding.filePath)) {
      console.warn(
        "Ignoring finding for a file not included in the PR:",
        finding.filePath,
      );
      continue;
    }

    const lineNumber =
      typeof finding.lineNumber === "number" &&
      Number.isInteger(finding.lineNumber) &&
      finding.lineNumber > 0
        ? finding.lineNumber
        : null;

    findings.push({
      severity: severity as AIReviewFinding["severity"],
      title: finding.title.trim(),
      filePath: finding.filePath,
      lineNumber,
      description: finding.description.trim(),
      codeSnippet:
        typeof finding.codeSnippet === "string"
          ? finding.codeSnippet
          : null,
      recommendation: finding.recommendation.trim(),
    });
  }

  return findings;
}

// ─────────────────────────────────────────────────────────────
// STEP 6: FORMAT GITHUB PR COMMENT
// ─────────────────────────────────────────────────────────────

function formatPrComment(
  findings: AIReviewFinding[],
): string {
  const severityIcon: Record<string, string> = {
    CRITICAL: "🔴",
    HIGH: "🟠",
    MEDIUM: "🟡",
    LOW: "🔵",
  };

  const counts = {
    CRITICAL: findings.filter(
      (f) => f.severity === "CRITICAL",
    ).length,
    HIGH: findings.filter(
      (f) => f.severity === "HIGH",
    ).length,
    MEDIUM: findings.filter(
      (f) => f.severity === "MEDIUM",
    ).length,
    LOW: findings.filter(
      (f) => f.severity === "LOW",
    ).length,
  };

  const lines = [
    "## 🔒 CodeSentinel Security Review",
    "",
    `Found **${findings.length}** issue(s) in the changed files.`,
    "",
    "| Severity | Findings |",
    "|---|---:|",
    `| 🔴 Critical | ${counts.CRITICAL} |`,
    `| 🟠 High | ${counts.HIGH} |`,
    `| 🟡 Medium | ${counts.MEDIUM} |`,
    `| 🔵 Low | ${counts.LOW} |`,
    "",
  ];

  if (findings.length === 0) {
    lines.push(
      "✅ No actionable security or code-quality issues were identified in the reviewed changes.",
      "",
      "*Powered by CodeSentinel AI*",
    );

    return lines.join("\n");
  }

  for (let index = 0; index < findings.length; index++) {
    const finding = findings[index];
    const icon = severityIcon[finding.severity];

    lines.push(
      `### ${index + 1}. ${icon} ${finding.severity} — ${finding.title}`,
      "",
      `**File:** \`${finding.filePath}\``,
    );

    if (finding.lineNumber !== null) {
      lines.push(`**Line:** ${finding.lineNumber}`);
    }

    lines.push(
      "",
      "**Description:**",
      finding.description,
      "",
    );

    if (finding.codeSnippet) {
      lines.push(
        "**Code:**",
        "```",
        finding.codeSnippet,
        "```",
        "",
      );
    }

    lines.push(
      "**Recommendation:**",
      finding.recommendation,
      "",
      "---",
      "",
    );
  }

  lines.push("*Powered by CodeSentinel AI*");

  return lines.join("\n");
}

// ─────────────────────────────────────────────────────────────
// STEP 7: MAIN PR WEBHOOK HANDLER
// ─────────────────────────────────────────────────────────────

export async function handlePullRequestWebhook(
  payload: PrPayload,
): Promise<void> {
  const {
    repoFullName,
    pullNumber,
    headSha,
    repoCloneUrl,
  } = payload;

  console.log(
    `Starting CodeSentinel PR review: ${repoFullName}#${pullNumber}`,
  );

  // Find project and GitHub account.
  const project = await prisma.project.findFirst({
    where: {
      repositoryUrl: repoCloneUrl,
    },
    include: {
      owner: {
        include: {
          githubAccount: true,
        },
      },
    },
  });

  if (!project) {
    console.log(
      "No project found for repository:",
      repoCloneUrl,
    );
    return;
  }

  const accessToken =
    project.owner.githubAccount?.accessToken;

  if (!accessToken) {
    console.log(
      "No GitHub access token found for project owner.",
    );
    return;
  }

  // Create scan.
  const scan = await prisma.scan.create({
    data: {
      projectId: project.id,
      userId: project.ownerId,
      type: "WEBHOOK",
      status: "RUNNING",
      branch: payload.headRef,
      commitHash: headSha,
      startedAt: new Date(),
    },
  });

  console.log("Scan created:", scan.id);

  try {
    // Fetch PR changed files.
    const changedFiles = await getPrChangedFiles(
      repoFullName,
      pullNumber,
      accessToken,
    );

    const filesToReview = changedFiles.filter(
      (file) =>
        file.status !== "removed" &&
        typeof file.patch === "string" &&
        file.patch.length > 0,
    );

    console.log(
      `Changed files received: ${changedFiles.length}`,
    );

    console.log(
      `Reviewable files: ${filesToReview.length}`,
    );

    // Handle PR without reviewable changes.
    if (filesToReview.length === 0) {
      await prisma.scan.update({
        where: {
          id: scan.id,
        },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
          totalFiles: changedFiles.length,
          scannedFiles: 0,
          totalFindings: 0,
        },
      });

      await postPrComment(
        repoFullName,
        pullNumber,
        accessToken,
        [
          "## ✅ CodeSentinel Review",
          "",
          "No reviewable file changes found in this PR.",
          "",
          "*Powered by CodeSentinel AI*",
        ].join("\n"),
      );

      return;
    }

    // Build context from PR diffs.
    const context = filesToReview
      .map(
        (file) =>
          `// File: ${file.filename}\n${file.patch}`,
      )
      .join("\n\n---\n\n");

    console.log(
      `PR diff context length: ${context.length}`,
    );

    // Generate embedding query.
    const question = `
Review the following pull request changes for security vulnerabilities,
logic bugs, and correctness problems.

${context.slice(0, 3000)}
`;

    const embedding = await EmbeddingService([question]);

    const queryVector = embedding[0];

    if (!queryVector) {
      throw new Error(
        "Failed to generate embedding for PR review.",
      );
    }

    // Retrieve related code context.
    const relatedChunks = await vectorSearch(
      queryVector,
      5,
      project.id,
    );

    const existingContext = relatedChunks
      .map((chunk) => chunk.content)
      .join("\n\n");

    // Combine PR diff and retrieved context.
    const fullContext = `
# PULL REQUEST CHANGES

${context}

# RELATED EXISTING CODE

${existingContext}
`;

    // ─────────────────────────────────────────────────────
    // LLM REVIEW PROMPT
    // ─────────────────────────────────────────────────────

    const reviewPrompt = `
You are CodeSentinel, an expert AI code security reviewer.

Analyze the supplied pull request changes for:

1. Security vulnerabilities
2. Logic and correctness bugs
3. Missing or inadequate error handling
4. Authentication and authorization problems
5. Input validation problems
6. Data exposure and sensitive information leaks
7. Performance and reliability problems

IMPORTANT RULES:

- Review every supplied changed file.
- Report each distinct issue separately.
- Do not combine multiple issues into one finding.
- Only report genuine, actionable issues.
- Do not invent vulnerabilities.
- Use the exact file paths provided in the pull request changes.
- Only report issues in changed files.
- Related existing code is context, not an additional changed file.
- Provide a line number when it can be determined from the diff.
- Use only CRITICAL, HIGH, MEDIUM, or LOW severity.
- If no genuine issues exist, return an empty findings array.
- Return valid JSON only.
- Do not include Markdown code fences or additional explanations.

Required JSON format:

{
  "findings": [
    {
      "severity": "HIGH",
      "title": "Short issue title",
      "filePath": "exact/path/to/file.ts",
      "lineNumber": 42,
      "description": "Explain the issue and its impact.",
      "codeSnippet": "Relevant code or null",
      "recommendation": "Provide a concrete fix."
    }
  ]
}

If no issues are found:

{
  "findings": []
}
`;

    // Call LLM.
    console.log("Sending PR changes to LLM...");

    const llmResponse = await llmCallTogetHumanAns(
      reviewPrompt,
      fullContext,
    );

    // Extract actual model response.
    const reviewAnswer = getLLMAnswer(llmResponse);

    console.log(
      "LLM response received. Length:",
      reviewAnswer.length,
    );

    // Parse individual findings.
    const aiFindings = parseAIReview(
      reviewAnswer,
      filesToReview,
    );

    console.log(
      `Valid AI findings extracted: ${aiFindings.length}`,
    );

    // ─────────────────────────────────────────────────────
    // SAVE EVERY FINDING INDIVIDUALLY IN PRISMA
    // ─────────────────────────────────────────────────────

    const savedFindings = await Promise.all(
      aiFindings.map((finding) =>
        prisma.finding.create({
          data: {
            scanId: scan.id,
            ruleId: "AI_REVIEW",
            ruleName: "CodeSentinel AI Review",
            severity: finding.severity,
            status: "OPEN",
            title: finding.title,
            description: finding.description,
            filePath: finding.filePath,
            lineNumber: finding.lineNumber,
            codeSnippet: finding.codeSnippet,
            recommendation: finding.recommendation,
          },
        }),
      ),
    );

    console.log(
      `Saved ${savedFindings.length} findings for scan ${scan.id}`,
    );

    // Calculate severity counts.
    const criticalCount = savedFindings.filter(
      (finding) => finding.severity === "CRITICAL",
    ).length;

    const highCount = savedFindings.filter(
      (finding) => finding.severity === "HIGH",
    ).length;

    const mediumCount = savedFindings.filter(
      (finding) => finding.severity === "MEDIUM",
    ).length;

    const lowCount = savedFindings.filter(
      (finding) => finding.severity === "LOW",
    ).length;

    // Update scan statistics.
    await prisma.scan.update({
      where: {
        id: scan.id,
      },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        totalFiles: changedFiles.length,
        scannedFiles: filesToReview.length,
        totalFindings: savedFindings.length,
        criticalCount,
        highCount,
        mediumCount,
        lowCount,
      },
    });

    // ─────────────────────────────────────────────────────
    // POST COMPLETE REVIEW TO GITHUB
    // ─────────────────────────────────────────────────────

    const comment = formatPrComment(aiFindings);

    await postPrComment(
      repoFullName,
      pullNumber,
      accessToken,
      comment,
    );

    console.log(
      `CodeSentinel PR review completed successfully: ${repoFullName}#${pullNumber}`,
    );
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : String(error);

    console.error(
      "CodeSentinel PR review failed:",
      errorMessage,
    );

    await prisma.scan
      .update({
        where: {
          id: scan.id,
        },
        data: {
          status: "FAILED",
          completedAt: new Date(),
          errorMessage: errorMessage.slice(0, 1000),
        },
      })
      .catch((updateError) => {
        console.error(
          updateError,
        );
      });
  }
}
