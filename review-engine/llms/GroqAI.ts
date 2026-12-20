
import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import { TavilySearch } from "@langchain/tavily";

const GroqApi = process.env.GROQ_API_KEY;
const TavilyApi = process.env.TAVILY_API_KEY;

if (!GroqApi) {
    throw new Error("GROQ_API_KEY is not set");
}

// Tavily is optional.
export const tools = TavilyApi
    ? [
        new TavilySearch({
            tavilyApiKey: TavilyApi,
            maxResults: 4,
            topic: "general",
        }),
    ]
    : [];

const baseLlm = new ChatGroq({
    apiKey: GroqApi,
    model: "openai/gpt-oss-120b",
    temperature: 0,
    maxTokens: 8192,
    maxRetries: 2,
});

export const llm =
    tools.length > 0
        ? baseLlm.bindTools(tools)
        : baseLlm;
