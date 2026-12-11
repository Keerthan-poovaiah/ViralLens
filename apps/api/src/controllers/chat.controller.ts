
import { Request, Response } from "express";
import { retrieveRelevantChunks } from "../services/retrieval.service.js";
import { generateDocumentAnswer } from "../services/gemini.service.js";

export const askDocuments = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = req.user;
  const question = req.body?.question;

  if (!user) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  if (
    typeof question !== "string" ||
    question.trim().length === 0
  ) {
    res.status(400).json({
      message: "Please provide a question",
    });
    return;
  }

  if (question.length > 2000) {
    res.status(400).json({
      message: "Question must be 2000 characters or fewer",
    });
    return;
  }

  try {
    // 1. Retrieve relevant document chunks
    const chunks = await retrieveRelevantChunks(
      question.trim(),
      user.id
    );

    if (chunks.length === 0) {
      res.status(200).json({
        answer:
          "I couldn't find any processed documents to answer your question. Please upload a PDF first.",
        sources: [],
      });
      return;
    }

    // 2. Prepare context for Gemini
    const contexts = chunks.map((chunk) => ({
      filename: chunk.filename,
      chunkIndex: chunk.chunk_index,
      content: chunk.content,
    }));

    // 3. Generate an answer grounded in retrieved context
    const answer = await generateDocumentAnswer(
      question.trim(),
      contexts
    );

    // 4. Return answer and source references
    const sources = chunks.map((chunk, index) => ({
      sourceNumber: index + 1,
      filename: chunk.filename,
      chunkIndex: chunk.chunk_index,
    }));

    res.status(200).json({
      answer,
      sources,
    });
  } catch (error) {
    console.error("Ask documents error:", error);

    res.status(500).json({
      message: "Failed to generate an answer",
    });
  }
};
