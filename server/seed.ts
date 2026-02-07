import { db } from "./db";
import { threads, messages, uploads } from "@shared/schema";
import type { Citation } from "@shared/schema";
import { eq } from "drizzle-orm";

const DEFAULT_USER_ID = "default-user";

export async function seedDatabase() {
  console.log("Seeding database...");
  console.log(process.env.DATABASE_URL);

  const existingThreads = await db.select().from(threads).where(eq(threads.userId, DEFAULT_USER_ID));
  if (existingThreads.length > 0) {
    return;
  }

  const [thread1] = await db.insert(threads).values({
    userId: DEFAULT_USER_ID,
    title: "Machine Learning Fundamentals",
  }).returning();

  const [thread2] = await db.insert(threads).values({
    userId: DEFAULT_USER_ID,
    title: "Research Paper Analysis",
  }).returning();

  const [thread3] = await db.insert(threads).values({
    userId: DEFAULT_USER_ID,
    title: "Exam Preparation - Algorithms",
  }).returning();

  await db.insert(messages).values([
    {
      threadId: thread1.id,
      role: "user",
      content: "Can you explain the difference between supervised and unsupervised learning?",
      citations: null,
    },
    {
      threadId: thread1.id,
      role: "assistant",
      content: "Based on your uploaded materials, supervised learning uses labeled training data to learn a mapping function from inputs to outputs. The algorithm learns from known examples. Unsupervised learning, on the other hand, works with unlabeled data and tries to find hidden patterns or structures. Common supervised methods include regression and classification, while unsupervised methods include clustering and dimensionality reduction.",
      citations: [
        { documentName: "Introduction to ML.pdf", pageNumber: 15 },
        { documentName: "ML Algorithms Overview.pdf", pageNumber: 8 },
      ] as Citation[],
    },
    {
      threadId: thread1.id,
      role: "user",
      content: "What about reinforcement learning?",
      citations: null,
    },
    {
      threadId: thread1.id,
      role: "assistant",
      content: "Reinforcement learning is a third paradigm where an agent learns by interacting with an environment. The agent receives rewards or penalties for its actions and learns to maximize cumulative reward over time. Your notes cover Q-learning and policy gradient methods as key approaches. The exploration-exploitation tradeoff is central to RL design.",
      citations: [
        { documentName: "Introduction to ML.pdf", pageNumber: 42 },
      ] as Citation[],
    },
  ]);

  await db.insert(messages).values([
    {
      threadId: thread2.id,
      role: "user",
      content: "Summarize the key findings from the attention mechanism paper",
      citations: null,
    },
    {
      threadId: thread2.id,
      role: "assistant",
      content: "The paper 'Attention Is All You Need' introduced the Transformer architecture, which relies entirely on self-attention mechanisms rather than recurrence or convolution. Key findings include: (1) Multi-head attention allows the model to attend to information from different representation subspaces, (2) The architecture achieves superior performance on translation tasks while being more parallelizable, and (3) Positional encodings are used to inject sequence order information.",
      citations: [
        { documentName: "Attention Is All You Need.pdf", pageNumber: 1 },
        { documentName: "Transformer Architecture Notes.pdf", pageNumber: 5 },
      ] as Citation[],
    },
  ]);

  await db.insert(uploads).values([
    {
      userId: DEFAULT_USER_ID,
      fileName: "Introduction to Machine Learning.pdf",
      fileType: "application/pdf",
      fileSize: 2456789,
      chunksAdded: 24,
      status: "completed",
    },
    {
      userId: DEFAULT_USER_ID,
      fileName: "Attention Is All You Need.pdf",
      fileType: "application/pdf",
      fileSize: 1876543,
      chunksAdded: 18,
      status: "completed",
    },
    {
      userId: DEFAULT_USER_ID,
      fileName: "Data Structures Lecture Recording.mp3",
      fileType: "audio/mpeg",
      fileSize: 15234567,
      chunksAdded: 32,
      status: "completed",
    },
    {
      userId: DEFAULT_USER_ID,
      fileName: "Algorithm Visualization Notes.png",
      fileType: "image/png",
      fileSize: 534210,
      chunksAdded: 5,
      status: "completed",
    },
  ]);
}
