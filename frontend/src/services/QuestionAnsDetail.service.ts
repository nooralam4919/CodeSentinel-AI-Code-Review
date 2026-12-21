
import { apiFetch } from "./api";

const ApiCallforSubmittingQuary = async (
    quary: string,
    projectId?: string
) => {
    const data = await apiFetch("/api/v1/agentreview/query", {
        method: "POST",
        body: {
            question: quary,
            ...(projectId ? { projectId } : {}),
        },
    });

    return data;
};

export { ApiCallforSubmittingQuary };
