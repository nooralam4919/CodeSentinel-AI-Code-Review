
import fs from "fs/promises";

type ChunkResult = {
    filePath: string;
    chunks: string[];
};

const REVIEW_ENGINE_URL =
    process.env.REVIEW_ENGINE_URL || "http://localhost:9000";

export const Chunking = async (
    files: string[]
): Promise<ChunkResult[]> => {

    const results: ChunkResult[] = [];

    for (const file of files) {

        const content = await fs.readFile(file, "utf-8");

        if (!content || content.trim().length === 0) {
            console.log("Skipping empty file:", file);
            continue;
        }

        const response = await fetch(
            `${REVIEW_ENGINE_URL}/RAG/process`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    filePath: file,
                    content,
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

        const result = await response.json();

        results.push({
            filePath: file,
            chunks: result.chunks ?? [],
        });
    }

    return results;
};
