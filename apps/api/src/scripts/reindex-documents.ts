
import "dotenv/config";
import { pool } from "../config/database.js";
import { processDocumentText } from "../services/document-processing.service.js";

const reindexDocuments = async (): Promise<void> => {
  try {
    // Find active, completed documents that have no chunks.
    const result = await pool.query(
      `SELECT
         d.id,
         d.user_id,
         d.filename,
         d.extracted_text
       FROM documents d
       WHERE d.is_active = TRUE
         AND d.status = 'completed'
         AND d.extracted_text IS NOT NULL
         AND NOT EXISTS (
           SELECT 1
           FROM document_chunks dc
           WHERE dc.document_id = d.id
         )
       ORDER BY d.created_at ASC`
    );

    console.log(`Found ${result.rows.length} documents to index.`);

    for (const document of result.rows) {
      try {
        console.log(`Processing: ${document.filename}`);

        const chunkCount = await processDocumentText(
          document.id,
          document.user_id,
          document.extracted_text
        );

        console.log(
          `Successfully indexed ${document.filename}: ${chunkCount} chunks`
        );
      } catch (error) {
        console.error(
          `Failed to index ${document.filename}:`,
          error
        );
      }
    }

    console.log("Document reindexing finished.");
  } catch (error) {
    console.error("Reindexing failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

reindexDocuments();
