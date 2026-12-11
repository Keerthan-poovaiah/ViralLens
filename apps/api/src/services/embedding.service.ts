
import { GoogleGenAI } from "@google/genai";

const EMBEDDING_MODEL = "gemini-embedding-001";
const EMBEDDING_DIMENSIONS = 768;

const getGeminiClient = (): GoogleGenAI => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from the API environment");
  }

  return new GoogleGenAI({ apiKey });
};

export const generateEmbeddings = async (
  texts: string[],
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"
): Promise<number[][]> => {
  if (texts.length === 0) return [];

  const ai = getGeminiClient();
  const allEmbeddings: number[][] = [];

  // Process in batches to avoid sending an excessively large request.
  const batchSize = 50;

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);

    const response = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: batch,
      config: {
        taskType,
        outputDimensionality: EMBEDDING_DIMENSIONS,
      },
    });

    const embeddings = response.embeddings?.map(
      (item) => item.values ?? []
    );

    if (!embeddings || embeddings.length !== batch.length) {
      throw new Error("Gemini returned an incomplete embedding response");
    }

    for (const embedding of embeddings) {
      if (embedding.length !== EMBEDDING_DIMENSIONS) {
        throw new Error("Gemini returned an unexpected embedding dimension");
      }

      allEmbeddings.push(embedding);
    }
  }

  return allEmbeddings;
};
