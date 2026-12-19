// Jina AI embeddings — jina-embeddings-v3 produces 1024-dim vectors.
// Free tier: 1,000,000 tokens/month (vs. Gemini's 1,000 req/day).
const JINA_API_URL = "https://api.jina.ai/v1/embeddings";
const JINA_MODEL = "jina-embeddings-v3";

export const Embedding = async (text: string): Promise<number[]> => {
  const apiKey = process.env.JINA_API_KEY;

  if (!apiKey) {
    throw new Error("JINA_API_KEY is not set in environment variables");
  }

  const response = await fetch(JINA_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: JINA_MODEL,
      input: [text],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Jina embedding API error ${response.status}: ${errorBody}`
    );
  }

  const data = (await response.json()) as {
    data: { embedding: number[] }[];
  };

  const vector = data.data[0]?.embedding;

  if (!vector || vector.length === 0) {
    throw new Error("Jina API returned an empty embedding vector");
  }

  return vector;
};
