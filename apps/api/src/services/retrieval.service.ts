
import { pool } from "../config/database.js";
import { generateEmbeddings } from "./embedding.service.js";

export interface RetrievedChunk {
  filename: string;
  chunk_index: number;
  content: string;
  distance: number;
}

export const retrieveRelevantChunks = async (
  question: string,
  userId: string
): Promise<RetrievedChunk[]> => {
  const [queryEmbedding] = await generateEmbeddings(
    [question],
    "RETRIEVAL_QUERY"
  );

  const vector = `[${queryEmbedding.join(",")}]`;

  const result = await pool.query(
    `SELECT
       dc.content,
       dc.chunk_index,
       d.filename,
       dc.embedding <=> $1::vector AS distance
     FROM document_chunks dc
     INNER JOIN documents d
       ON d.id = dc.document_id
     WHERE d.user_id = $2
       AND d.is_active = TRUE
       AND d.status = 'completed'
     ORDER BY dc.embedding <=> $1::vector
     LIMIT 6`,
    [vector, userId]
  );

  return result.rows;
};
