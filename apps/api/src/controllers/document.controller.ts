
import { Request, Response } from "express";
import { unlink } from "fs/promises";
import { pool } from "../config/database.js";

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

  try {
    const result = await pool.query(
      `INSERT INTO documents
        (user_id, filename, storage_path, mime_type, size_bytes, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING id, filename, mime_type, size_bytes, status, created_at`,
      [
        user.id,
        file.originalname,
        file.filename,
        file.mimetype,
        file.size,
      ]
    );

    res.status(201).json({
      message: "Document uploaded successfully",
      document: result.rows[0],
    });
  } catch (error) {
    // If the database insert fails, don't leave an orphaned file.
    await unlink(file.path).catch(() => undefined);

    console.error("Document upload error:", error);

    res.status(500).json({
      message: "Failed to save document information",
    });
  }
};
