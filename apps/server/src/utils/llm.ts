import { ChatOpenAI } from "@langchain/openai";

let model: ChatOpenAI | null = null;

export function getModel(): ChatOpenAI {
  if (!model) {
    model = new ChatOpenAI({
      model: "llama-3.3-70b-versatile",
      temperature: 0.8,
      maxTokens: 200,
      apiKey: process.env.GROQ_API_KEY,
      configuration: {
        baseURL: "https://api.groq.com/openai/v1",
      },
    });
  }
  return model;
}
