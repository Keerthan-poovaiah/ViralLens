import { Router } from "express";
import { authenticate } from "../middleware/auth.middlware.js";
import { uploadPdf } from "../middleware/upload.middleware.js";
import { uploadDocument, getDocuments, deleteDocument, replaceDocument } from "../controllers/document.controller.js";

const router = Router();

router.post(
  "/upload",
  authenticate,
  uploadPdf.single("document"),
  uploadDocument
);
router.get("/", authenticate, getDocuments);
router.delete("/:id", authenticate, deleteDocument);
router.put("/:id/replace", authenticate, uploadPdf.single("document"), replaceDocument);

export default router;