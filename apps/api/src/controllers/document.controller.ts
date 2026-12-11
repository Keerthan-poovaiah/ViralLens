
import { Request, Response } from "express";
import { pool } from "../config/database.js";
import { extractPdfText } from "../services/pdf.service.js";

import { unlink } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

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


export const getDocuments = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = req.user;

  if (!user) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT
         id,
         filename,
         mime_type,
         size_bytes,
         status,
         created_at,
         updated_at
       FROM documents
       WHERE user_id = $1
         AND is_active = TRUE
       ORDER BY created_at DESC`,
      [user.id]
    );

    res.status(200).json({
      documents: result.rows,
    });
  } catch (error) {
    console.error("Get documents error:", error);
    res.status(500).json({
      message: "Failed to retrieve documents",
    });
  }
};


const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const uploadDirectory = path.resolve(
  currentDirectory,
  "../../storage/uploads"
);

export const deleteDocument = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = req.user;
  const { id } = req.params;

  if (!user) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const result = await pool.query(
      `DELETE FROM documents
       WHERE id = $1 AND user_id = $2
       RETURNING id, storage_path`,
      [id, user.id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        message: "Document not found",
      });
      return;
    }

    const document = result.rows[0];

    const filePath = path.join(
      uploadDirectory,
      path.basename(document.storage_path)
    );

    try {
      await unlink(filePath);
    } catch (error) {
      console.error("Failed to remove document file:", error);
      res.status(500).json({
        message: "Document record deleted, but file cleanup failed",
      });
      return;
    }

    res.status(200).json({
      message: "Document permanently deleted",
    });
  } catch (error) {
    console.error("Delete document error:", error);
    res.status(500).json({
      message: "Failed to delete document",
    });
  }
};
