# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**UIGen** — an AI-powered React component generator with live preview. Users describe components in natural language; Claude generates them via streaming tool calls. Supports authenticated (persisted via Prisma/SQLite) and anonymous (in-memory only) sessions.

## Commands

```bash
npm run setup       # First-time setup: install deps + generate Prisma client + run migrations
npm run dev         # Dev server with Turbopack on :3000
npm run dev:daemon  # Dev server in background (logs → logs.txt)
npm run build       # Production build
npm run lint        # ESLint (Next.js config)
npm run test        # Vitest tests (run a single file: npx vitest src/lib/__tests__/file-system.test.ts)
npm run db:reset    # Destructive: reset Prisma SQLite database
```

Set `ANTHROPIC_API_KEY` in `.env` to use real AI. Leave it blank to use the built-in `MockLanguageModel` (generates Counter/Form/Card components without an API key).

## Architecture

### Virtual File System

`src/lib/file-system.ts` — `VirtualFileSystem` is a pure in-memory class. No disk I/O. Files are serialized to JSON for database persistence (Project.data column) and for streaming snapshot updates to the client. All AI tool executions mutate this object; the file tree UI reads from it.

### AI Tool Loop

`src/app/api/chat/route.ts` handles streaming. Claude receives two tools:
- `str_replace_editor` (`src/lib/tools/str-replace.ts`) — view/create/str_replace/insert on virtual files
- `file_manager` (`src/lib/tools/file-manager.ts`) — file deletion/rename operations

Tool results execute on the client via `handleToolCall()` in `FileSystemContext`. The AI SDK (`@ai-sdk/react`) manages the round-trip; `maxSteps: 40` allows multi-file generation in one conversation turn.

### State via React Contexts

- `FileSystemContext` (`src/lib/contexts/`) — owns the `VirtualFileSystem` instance, selected file, and `handleToolCall`
- `ChatContext` — wraps `useChat` from `@ai-sdk/react`, forwards tool calls to `FileSystemContext`

### Component Preview

`PreviewFrame` (`src/components/preview/`) renders user-generated components inside an iframe. Babel standalone transpiles JSX in-browser; React, ReactDOM, and Tailwind are injected dynamically. Import errors are caught and displayed inline.

### Auth

JWT stored in HTTP-only secure cookies (7-day expiry, `jose` library). Server actions in `src/actions/` validate the session before any DB access. Anonymous users skip auth entirely — their work is stored in `FileSystemContext` only (no persistence).

### Key Design Decisions

- **Prompt caching**: The system prompt in `src/lib/prompts/generation.tsx` uses `providerOptions.anthropic.cacheControl` for ephemeral cache to reduce costs on repeated turns.
- **Path alias**: `@/*` → `src/*` throughout (configured in `tsconfig.json`).
- **Resizable layout**: Left = Chat (35%), Right = Preview or Code Editor (65%). Code view further splits into FileTree (30%) + MonacoEditor (70%).
- **`node-compat.cjs`**: Required polyfill loaded via `--require` in npm scripts for certain Node.js module compatibility.

## Testing

Tests live in `src/**/__tests__/`. Coverage includes `VirtualFileSystem`, `ChatContext`, `FileSystemContext`, and major UI components. Uses Vitest + React Testing Library + jsdom.
