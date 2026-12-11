
import { pool } from "../config/database.js";
import { splitIntoChunks } from "./chunking.service.js";
import { generateEmbeddings } from "./embedding.service.js";

export const processDocumentText = async (
  documentId: string,
  userId: string,
  extractedText: string
): Promise<number> => {
  const chunks = splitIntoChunks(extractedText);

  if (chunks.length === 0) {
    throw new Error("No usable text chunks were created");
  }

  const embeddings = await generateEmbeddings(
    chunks,
    "RETRIEVAL_DOCUMENT"
  );

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Reprocessing a document replaces its previous chunks.
    await client.query(
      `DELETE FROM document_chunks
       WHERE document_id = $1`,
      [documentId]
    );

    for (let i = 0; i < chunks.length; i++) {
      const vector = `[${embeddings[i].join(",")}]`;

      await client.query(
  `INSERT INTO document_chunks
   (document_id, user_id, chunk_index, content, embedding)
   VALUES ($1, $2, $3, $4, $5::vector)`,
  [documentId, userId, i, chunks[i], vector]
);
    }

    await client.query(
      `UPDATE documents
       SET status = 'completed',
           updated_at = NOW()
       WHERE id = $1 AND user_id = $2`,
      [documentId, userId]
    );

    await client.query("COMMIT");

    return chunks.length;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
