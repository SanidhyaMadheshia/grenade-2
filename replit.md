# SecondBrain - Intelligent Academic Knowledge System

## Overview
A RAG-based Second Brain for students. Upload academic content (PDFs, images, audio, video) and chat with an AI assistant that provides contextual answers with citations.

## Architecture
- **Frontend**: React + Vite + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: wouter (client-side), Express (server-side)
- **State**: TanStack React Query

## Project Structure
- `client/src/pages/` - Landing, Dashboard, Chat, Upload pages
- `client/src/components/` - AppSidebar, ChatBubble, ThemeToggle, UI components
- `server/` - Express API, storage layer, database connection, seed data
- `shared/schema.ts` - Drizzle schema (users, threads, messages, uploads)

## Pages
- `/` - Landing page with hero, features, how-it-works sections
- `/dashboard` - Thread management, stats, recent uploads
- `/chat/:threadId` - ChatGPT-style chat with citations
- `/upload` - Drag-and-drop file upload with progress tracking

## API Routes (prefix: /api)
- `GET /health` - Health check
- `GET /users/:userId/threads` - List threads
- `POST /users/:userId/threads` - Create thread
- `GET /threads/:threadId` - Get thread
- `DELETE /threads/:threadId` - Delete thread
- `GET /chat/:threadId/history` - Get chat history
- `POST /chat` - Send message (body: { thread_id, message })
- `POST /upload-pdf` - Upload file (multipart/form-data)
- `GET /users/:userId/uploads` - List uploads

## Default User
Uses `default-user` as the user ID (no auth implemented).

## Theme
Academic blue/indigo color scheme with Inter font family. Supports light/dark mode.
