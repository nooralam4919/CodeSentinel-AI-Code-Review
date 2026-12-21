
const REVIEW_ENGINE_URL =
    process.env.REVIEW_ENGINE_URL || "http://localhost:9000";

const llmCallTogetHumanAns = async (
    questionForLLM: any,
    databaseContext: any
) => {
    try {
        const response = await fetch(
            `${REVIEW_ENGINE_URL}/llmcall/forans`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    question: questionForLLM,
                    context: databaseContext,
                }),
            }
        );

        console.log("===============================================================");
        console.log("Status:", response.status);

        const data = await response.json();

        console.log("LLM response keys:", Object.keys(data));
        console.log(
            "LLM answer length:",
            typeof data.answer === "string"
                ? data.answer.length
                : "Not a string"
        );
        console.log("LLM finish reason:", data.finish_reason);
        console.log("Response:", data);

        if (!response.ok) {
            throw new Error(
                data.message || "Data is not present in question chunking"
            );
        }

        return data;

    } catch (error) {
        console.log("Error in LLM API call:", error);

        const message =
            error instanceof Error ? error.message : "";

        console.log(message);

        throw error;
    }
};

export {
    llmCallTogetHumanAns,
};
