
import { Request, Response } from "express";
import { pool } from "../config/database.js";
import { extractPdfText } from "../services/pdf.service.js";
import { processDocumentText } from "../services/document-processing.service.js";

import { unlink } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

// Storage directory
const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const uploadDirectory = path.resolve(
  currentDirectory,
  "../../storage/uploads"
);

// UPLOAD DOCUMENT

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
    // 1. Create document record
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

    // 2. Extract PDF text
    const extractedText = await extractPdfText(file.path);

    // 3. Save extracted text
    await pool.query(
      `UPDATE documents
       SET extracted_text = $1,
           updated_at = NOW()
       WHERE id = $2 AND user_id = $3`,
      [extractedText, document.id, user.id]
    );

    // 4. Generate chunks and Gemini embeddings
    const chunkCount = await processDocumentText(
      document.id,
      user.id,
      extractedText
    );

    // 5. Return success
    res.status(201).json({
      message: "Document uploaded and indexed successfully",
      document: {
        ...document,
        status: "completed",
        chunkCount,
      },
    });
  } catch (error) {
    console.error("Document processing error:", error);

    if (documentId) {
      await pool.query(
        `UPDATE documents
         SET status = 'failed',
             updated_at = NOW()
         WHERE id = $1 AND user_id = $2`,
        [documentId, user.id]
      ).catch(console.error);
    }

    res.status(500).json({
      message: "Document uploaded, but processing failed",
    });
  }
};

// GET USER DOCUMENTS

export const getDocuments = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = req.user;

  if (!user) {
    res.status(401).json({
      message: "Authentication required",
    });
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

// DELETE DOCUMENT

export const deleteDocument = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = req.user;
  const { id } = req.params;

  if (!user) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  try {
    // Find the user's document first
    const result = await pool.query(
      `SELECT id, storage_path
       FROM documents
       WHERE id = $1 AND user_id = $2`,
      [id, user.id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        message: "Document not found",
      });
      return;
    }

    const document = result.rows[0];

    // Remove physical file
    const filePath = path.join(
      uploadDirectory,
      path.basename(document.storage_path)
    );

    try {
      await unlink(filePath);
    } catch (error) {
      console.error("Failed to remove document file:", error);

      res.status(500).json({
        message: "Failed to delete document file",
      });
      return;
    }

    // Delete database record.
    // Associated chunks are deleted through ON DELETE CASCADE.
    await pool.query(
      `DELETE FROM documents
       WHERE id = $1 AND user_id = $2`,
      [id, user.id]
    );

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

// REPLACE DOCUMENT

export const replaceDocument = async (
  req: Request,
  res: Response
): Promise<void> => {
  const file = req.file;
  const user = req.user;
  const oldDocumentId = req.params.id;

  if (!file || !user) {
    res.status(400).json({
      message: "A PDF file and authenticated user are required",
    });
    return;
  }

  let newDocumentId: string | undefined;

  try {
    // 1. Verify ownership and active status of old document
    const oldResult = await pool.query(
      `SELECT id
       FROM documents
       WHERE id = $1
         AND user_id = $2
         AND is_active = TRUE`,
      [oldDocumentId, user.id]
    );

    if (oldResult.rows.length === 0) {
      await unlink(file.path).catch(() => {});

      res.status(404).json({
        message: "Active document not found",
      });
      return;
    }

    // 2. Create replacement as inactive
    const insertResult = await pool.query(
      `INSERT INTO documents
        (user_id, filename, storage_path, mime_type, size_bytes,
         status, replaced_document_id, is_active)
       VALUES ($1, $2, $3, $4, $5, 'processing', $6, FALSE)
       RETURNING id, filename, mime_type, size_bytes, status, created_at`,
      [
        user.id,
        file.originalname,
        file.filename,
        file.mimetype,
        file.size,
        oldDocumentId,
      ]
    );

    const newDocument = insertResult.rows[0];
    newDocumentId = newDocument.id;

    // 3. Extract replacement PDF text
    const extractedText = await extractPdfText(file.path);

    // 4. Save extracted text
    await pool.query(
      `UPDATE documents
       SET extracted_text = $1,
           updated_at = NOW()
       WHERE id = $2 AND user_id = $3`,
      [extractedText, newDocument.id, user.id]
    );

    // 5. Generate chunks and embeddings
    const chunkCount = await processDocumentText(
      newDocument.id,
      user.id,
      extractedText
    );

    // 6. Activate new version and deactivate old version
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Lock old document to avoid concurrent replacements
      const lockedOldDocument = await client.query(
        `SELECT id
         FROM documents
         WHERE id = $1
           AND user_id = $2
           AND is_active = TRUE
         FOR UPDATE`,
        [oldDocumentId, user.id]
      );

      if (lockedOldDocument.rows.length === 0) {
        throw new Error(
          "The original document is no longer active"
        );
      }

      // Deactivate previous version
      await client.query(
        `UPDATE documents
         SET is_active = FALSE,
             updated_at = NOW()
         WHERE id = $1 AND user_id = $2`,
        [oldDocumentId, user.id]
      );

      // Activate replacement
      await client.query(
        `UPDATE documents
         SET is_active = TRUE,
             updated_at = NOW()
         WHERE id = $1 AND user_id = $2`,
        [newDocument.id, user.id]
      );

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    // 7. Return success
    res.status(200).json({
      message: "Document replaced and indexed successfully",
      document: {
        ...newDocument,
        status: "completed",
        is_active: true,
        replaced_document_id: oldDocumentId,
        chunkCount,
      },
    });
  } catch (error) {
    console.error("Document replacement error:", error);

    if (newDocumentId) {
      await pool.query(
        `UPDATE documents
         SET status = 'failed',
             is_active = FALSE,
             updated_at = NOW()
         WHERE id = $1 AND user_id = $2`,
        [newDocumentId, user.id]
      ).catch(console.error);
    }

    await unlink(file.path).catch(() => {});

    res.status(500).json({
      message:
        "Document replacement failed. The original document remains active.",
    });
  }
};
