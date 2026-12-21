
import { apiFetch } from "./api";

// Calls the multi-agent review endpoint.
export async function submitMultiAgentReview(
    question: string,
    projectId?: string
): Promise<{
    answer: string;
    agentsUsed: string[];
    plannerMode: "single" | "multi" | "full" | "none";
    plannerReason: string;
    severity: {
        overall: string;
        critical: number;
        high: number;
        medium: number;
        low: number;
        info: number;
    };
}> {
    const data = await apiFetch("/api/v1/review/multi", {
        method: "POST",
        body: {
            question,
            ...(projectId ? { projectId } : {}),
        },
    });

    // Backend wraps in ApiResponse — unwrap
    return data.data ?? data;
}
