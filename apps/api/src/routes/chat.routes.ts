
import { Router } from "express";
import { authenticate } from "../middleware/auth.middlware.js";
import { askDocuments } from "../controllers/chat.controller.js";

const router = Router();

router.post("/ask", authenticate, askDocuments);

export default router;
