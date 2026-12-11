
import { Request, Response } from "express";
import { pool } from "../config/database.js";
import { extractPdfText } from "../services/pdf.service.js";

export const uploadDocument = async (
  req: Request,
  res: Response
): Promise<void> => {
  const file = req.file;
  const user = req.user;

  if (!file || !user) {
    res.status(400).json({
      message: "A PDF file and authenticated user are required",
    });
    return;
  }

  let documentId: string | undefined;

  try {
    const result = await pool.query(
      `INSERT INTO documents
        (user_id, filename, storage_path, mime_type, size_bytes, status)
       VALUES ($1, $2, $3, $4, $5, 'processing')
       RETURNING id, filename, mime_type, size_bytes, status, created_at`,
      [
        user.id,
        file.originalname,
        file.filename,
        file.mimetype,
        file.size,
      ]
    );

    const document = result.rows[0];
    documentId = document.id;

    const extractedText = await extractPdfText(file.path);

    await pool.query(
      `UPDATE documents
       SET extracted_text = $1,
           status = 'completed',
           updated_at = NOW()
       WHERE id = $2 AND user_id = $3`,
      [extractedText, documentId, user.id]
    );

    res.status(201).json({
      message: "Document uploaded and processed successfully",
      document: {
        ...document,
        status: "completed",
      },
    });
  } catch (error) {
    console.error("Document processing error:", error);

    if (documentId) {
      await pool.query(
        `UPDATE documents
         SET status = 'failed', updated_at = NOW()
         WHERE id = $1 AND user_id = $2`,
        [documentId, user.id]
      ).catch(console.error);
    }

    res.status(500).json({
      message: "Document uploaded, but processing failed",
    });
  }
};
