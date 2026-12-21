
const REVIEW_ENGINE_URL =
    process.env.REVIEW_ENGINE_URL || "http://localhost:9000";

export const EmbeddingService = async (chunks: string[]) => {
    const arrEmbedding = [];

    for (const chunk of chunks) {
        const response = await fetch(
            `${REVIEW_ENGINE_URL}/RAG/embedding`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    content: chunk,
                }),
            }
        );

        if (!response.ok) {
            const errorText = await response.text();

            console.log(
                "Review Engine Error:",
                response.status,
                errorText
            );

            throw new Error(
                `Review Engine failed: ${response.status}`
            );
        }

        const data = await response.json();

        console.log("data after embedding:", data);

        if (!data.embedding) {
            throw new Error(
                "Embedding is missing from Review Engine response"
            );
        }

        arrEmbedding.push(data.embedding);
    }

    return arrEmbedding;
};
