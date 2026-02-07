import { eq, desc } from "drizzle-orm";
import { db } from "./db";
import {
  users, threads, messages, uploads,
  type User, type InsertUser,
  type Thread, type InsertThread,
  type Message, type InsertMessage,
  type Upload, type InsertUpload,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getThreadsByUser(userId: string): Promise<Thread[]>;
  getThread(id: string): Promise<Thread | undefined>;
  createThread(thread: InsertThread): Promise<Thread>;
  updateThreadTitle(id: string, title: string): Promise<Thread | undefined>;
  deleteThread(id: string): Promise<void>;

  getMessagesByThread(threadId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;

  getUploadsByUser(userId: string): Promise<Upload[]>;
  createUpload(upload: InsertUpload): Promise<Upload>;
  updateUploadStatus(id: string, status: string, chunksAdded?: number): Promise<Upload | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getThreadsByUser(userId: string): Promise<Thread[]> {
    return db.select().from(threads).where(eq(threads.userId, userId)).orderBy(desc(threads.createdAt));
  }

  async getThread(id: string): Promise<Thread | undefined> {
    const [thread] = await db.select().from(threads).where(eq(threads.id, id));
    return thread;
  }

  async createThread(thread: InsertThread): Promise<Thread> {
    const [created] = await db.insert(threads).values(thread).returning();
    return created;
  }

  async updateThreadTitle(id: string, title: string): Promise<Thread | undefined> {
    const [updated] = await db.update(threads).set({ title }).where(eq(threads.id, id)).returning();
    return updated;
  }

  async deleteThread(id: string): Promise<void> {
    await db.delete(messages).where(eq(messages.threadId, id));
    await db.delete(threads).where(eq(threads.id, id));
  }

  async getMessagesByThread(threadId: string): Promise<Message[]> {
    return db.select().from(messages).where(eq(messages.threadId, threadId)).orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    return created;
  }

  async getUploadsByUser(userId: string): Promise<Upload[]> {
    return db.select().from(uploads).where(eq(uploads.userId, userId)).orderBy(desc(uploads.createdAt));
  }

  async createUpload(upload: InsertUpload): Promise<Upload> {
    const [created] = await db.insert(uploads).values(upload).returning();
    return created;
  }

  async updateUploadStatus(id: string, status: string, chunksAdded?: number): Promise<Upload | undefined> {
    const updateData: any = { status };
    if (chunksAdded !== undefined) {
      updateData.chunksAdded = chunksAdded;
    }
    const [updated] = await db.update(uploads).set(updateData).where(eq(uploads.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
