
const REVIEW_ENGINE_URL =
    process.env.REVIEW_ENGINE_URL || "http://localhost:9000";

const questionChucking = async (userQuestion: string) => {
    try {
        const response = await fetch(
            `${REVIEW_ENGINE_URL}/questionchunk/analyze-question`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    question: userQuestion,
                }),
            }
        );

        const data = await response.json();

        console.log("Question chunking response:", data);

        if (!response.ok) {
            console.log("Problem in question chunking:", data);
            console.log("Status:", response.status);

            throw new Error(
                data.message || "Data is not present in question chunking"
            );
        }

        return data;

    } catch (error: any) {
        console.error(
            "Question chunking has a problem:",
            error
        );

        throw error;
    }
};

export {
    questionChucking,
};
