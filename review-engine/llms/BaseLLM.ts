import { StateGraph, MessagesAnnotation, } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { llm, tools, } from "./GroqAI.js";


const toolNode = new ToolNode(tools);


async function baseLLM(state: any) {

    console.log("LLM calling happening....");

    const response = await llm.invoke(state.messages);

    console.log("Groq finish reason:",
        response.response_metadata?.finish_reason
    );

    console.log("Groq token usage:",
        response.response_metadata?.tokenUsage
    );

    console.log("Groq response length:",
        typeof response.content === "string"
            ? response.content.length
            : "Non-string response"
    );

    return {
        messages: [response],
    };
}


function conditionalEdge(state: any) {
    const lastMessage = state.messages.at(-1);

    if (lastMessage?.tool_calls?.length) {
        console.log("Tavily tool calling...");
        return "tools";
    }
    return "__end__";
}


const workflow = new StateGraph(MessagesAnnotation)

    .addNode("agent", baseLLM)
    .addNode("tools", toolNode)
    .addEdge("__start__", "agent")
    .addEdge("tools", "agent")
    .addConditionalEdges( "agent", conditionalEdge );



const app = workflow.compile();



export const generateAnswer = async (
    question: string,
    context: string
) => {
    const result = await app.invoke({
        messages: [
            {
                role: "system",
                content: `
        You are CodeSentinel AI, an expert software engineer and security reviewer.

        GENERAL RULES:
        - Follow the user's instructions precisely.
        - Be accurate and evidence-based.
        - Never invent file paths, functions, vulnerabilities, or line numbers.
        - Use the supplied repository context as the primary source.
        - If information is missing, clearly state that it is unavailable.

        PULL REQUEST REVIEW RULES:
        When the user requests a code review:
        - Analyze the supplied changed files and diffs.
        - Report each distinct, genuine issue separately.
        - Do not combine unrelated issues.
        - Do not report hypothetical vulnerabilities as confirmed findings.
        - Use exact file paths from the supplied changes.
        - Follow the exact JSON schema requested by the user.
        - Return valid JSON only.
        - Do not include Markdown fences or additional explanations.

        REPOSITORY CONTEXT:
        ${context}
                        `
                    },
                    {
                        role: "user",
                        content: question
                    }
                ]
            });

            const finalMessage = result.messages.at(-1);

            if (!finalMessage) {
                throw new Error("LLM returned an empty response");
            }

            return finalMessage.content;
};



