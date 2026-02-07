import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { z } from "zod";
import { storage } from "./storage";
import type { Citation } from "@shared/schema";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => {
      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.originalname}`;
      cb(null, uniqueName);
    },
  }),
  limits: { fileSize: 100 * 1024 * 1024 },
});

const academicResponses = [
  {
    content: "Based on the uploaded materials, this concept relates to the fundamental principles discussed in your documents. The key idea is that knowledge retrieval systems can significantly improve learning outcomes by providing contextual access to relevant information across multiple sources.",
    citations: [
      { documentName: "Introduction to Machine Learning.pdf", pageNumber: 12 },
      { documentName: "Research Methods Guide.pdf", pageNumber: 45 },
    ] as Citation[],
  },
  {
    content: "Your uploaded materials cover this topic extensively. The research suggests that active recall combined with spaced repetition leads to optimal retention. RAG-based systems can assist by surfacing the most relevant passages from your study materials at the right time.",
    citations: [
      { documentName: "Cognitive Science Notes.pdf", pageNumber: 23 },
    ] as Citation[],
  },
  {
    content: "Looking through your knowledge base, I found several relevant sections. The main takeaway is that understanding the relationships between concepts is more valuable than memorizing isolated facts. Your materials discuss this through the lens of constructivist learning theory.",
    citations: [
      { documentName: "Educational Psychology.pdf", pageNumber: 78 },
      { documentName: "Study Strategies Guide.pdf", pageNumber: 15 },
    ] as Citation[],
  },
  {
    content: "This is an interesting question. Based on the documents in your knowledge base, the answer involves multiple interconnected factors. The primary sources suggest that systematic analysis and evidence-based reasoning are essential when approaching complex academic problems.",
    citations: [
      { documentName: "Critical Thinking Handbook.pdf", pageNumber: 34 },
      { documentName: "Academic Writing Guide.pdf", pageNumber: 8 },
    ] as Citation[],
  },
  {
    content: "I've searched through your uploaded materials and found relevant information. The concept you're asking about is well-documented in academic literature. Your notes highlight the importance of iterative learning and the application of theoretical frameworks to practical scenarios.",
    citations: [
      { documentName: "Research Methodology.pdf", pageNumber: 56 },
    ] as Citation[],
  },
];

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.get("/api/users/:userId/threads", async (req, res) => {
    try {
      const threads = await storage.getThreadsByUser(req.params.userId);
      res.json(threads);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const createThreadSchema = z.object({
    title: z.string().min(1).max(200).default("New Thread"),
  });

  app.post("/api/users/:userId/threads", async (req, res) => {
    try {
      const parsed = createThreadSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request", errors: parsed.error.issues });
      }
      const thread = await storage.createThread({
        userId: req.params.userId,
        title: parsed.data.title,
      });
      res.json(thread);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/threads/:threadId", async (req, res) => {
    try {
      const thread = await storage.getThread(req.params.threadId);
      if (!thread) {
        return res.status(404).json({ message: "Thread not found" });
      }
      res.json(thread);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/threads/:threadId", async (req, res) => {
    try {
      await storage.deleteThread(req.params.threadId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/chat/:threadId/history", async (req, res) => {
    try {
      const msgs = await storage.getMessagesByThread(req.params.threadId);
      res.json(msgs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const chatSchema = z.object({
    thread_id: z.string().min(1),
    message: z.string().min(1).max(10000),
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const parsed = chatSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request", errors: parsed.error.issues });
      }
      const { thread_id, message } = parsed.data;

      const thread = await storage.getThread(thread_id);
      if (!thread) {
        return res.status(404).json({ message: "Thread not found" });
      }

      const userMsg = await storage.createMessage({
        threadId: thread_id,
        role: "user",
        content: message,
        citations: null,
      });

      const existingMessages = await storage.getMessagesByThread(thread_id);
      if (existingMessages.length <= 1) {
        const titleWords = message.split(" ").slice(0, 6).join(" ");
        await storage.updateThreadTitle(thread_id, titleWords + (message.split(" ").length > 6 ? "..." : ""));
      }

      await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200));

      const responseTemplate = academicResponses[Math.floor(Math.random() * academicResponses.length)];

      const assistantMsg = await storage.createMessage({
        threadId: thread_id,
        role: "assistant",
        content: responseTemplate.content,
        citations: responseTemplate.citations,
      });

      res.json({
        userMessage: userMsg,
        assistantMessage: assistantMsg,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const userId = req.body.user_id || "default-user";
      const chunksAdded = Math.floor(Math.random() * 30) + 5;

      const uploadRecord = await storage.createUpload({
        userId,
        threadId: null,
        fileName: req.file.originalname,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        chunksAdded,
        status: "completed",
      });

      res.json({
        id: uploadRecord.id,
        chunks_added: chunksAdded,
        thread_id: null,
        file_name: req.file.originalname,
        status: "completed",
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/users/:userId/uploads", async (req, res) => {
    try {
      const userUploads = await storage.getUploadsByUser(req.params.userId);
      res.json(userUploads);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
