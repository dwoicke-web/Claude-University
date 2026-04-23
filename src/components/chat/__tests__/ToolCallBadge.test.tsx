import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge } from "../ToolCallBadge";

afterEach(() => {
  cleanup();
});

function makeTool(
  toolName: string,
  args: Record<string, unknown>,
  state: string,
  result?: unknown
) {
  return { toolName, args, state, result };
}

test("shows 'Creating <filename>' for str_replace_editor create command", () => {
  render(
    <ToolCallBadge
      tool={makeTool("str_replace_editor", { command: "create", path: "/src/App.jsx" }, "call")}
    />
  );
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("shows 'Editing <filename>' for str_replace_editor str_replace command", () => {
  render(
    <ToolCallBadge
      tool={makeTool("str_replace_editor", { command: "str_replace", path: "/src/Card.tsx" }, "call")}
    />
  );
  expect(screen.getByText("Editing Card.tsx")).toBeDefined();
});

test("shows 'Editing <filename>' for str_replace_editor insert command", () => {
  render(
    <ToolCallBadge
      tool={makeTool("str_replace_editor", { command: "insert", path: "/src/index.ts" }, "call")}
    />
  );
  expect(screen.getByText("Editing index.ts")).toBeDefined();
});

test("shows 'Reading <filename>' for str_replace_editor view command", () => {
  render(
    <ToolCallBadge
      tool={makeTool("str_replace_editor", { command: "view", path: "/src/utils.ts" }, "call")}
    />
  );
  expect(screen.getByText("Reading utils.ts")).toBeDefined();
});

test("shows 'Undoing edit in <filename>' for undo_edit command", () => {
  render(
    <ToolCallBadge
      tool={makeTool("str_replace_editor", { command: "undo_edit", path: "/src/App.jsx" }, "call")}
    />
  );
  expect(screen.getByText("Undoing edit in App.jsx")).toBeDefined();
});

test("falls back to toolName for unknown tools", () => {
  render(
    <ToolCallBadge
      tool={makeTool("file_manager", { action: "delete" }, "call")}
    />
  );
  expect(screen.getByText("file_manager")).toBeDefined();
});

test("shows spinner when state is not result", () => {
  const { container } = render(
    <ToolCallBadge
      tool={makeTool("str_replace_editor", { command: "create", path: "/src/App.jsx" }, "call")}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeTruthy();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("shows green dot when state is result with a result value", () => {
  const { container } = render(
    <ToolCallBadge
      tool={makeTool("str_replace_editor", { command: "create", path: "/src/App.jsx" }, "result", "ok")}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeTruthy();
  expect(container.querySelector(".animate-spin")).toBeNull();
});
