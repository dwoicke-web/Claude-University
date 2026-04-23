"use client";

import { Loader2 } from "lucide-react";

interface StrReplaceArgs {
  command?: "view" | "create" | "str_replace" | "insert" | "undo_edit";
  path?: string;
}

interface ToolInvocation {
  toolName: string;
  state: string;
  result?: unknown;
  args?: unknown;
}

interface ToolCallBadgeProps {
  tool: ToolInvocation;
}

function getFriendlyLabel(toolName: string, args: unknown): string {
  if (toolName === "str_replace_editor") {
    const { command, path } = (args as StrReplaceArgs) ?? {};
    const filename = path?.split("/").pop() ?? path ?? "";
    switch (command) {
      case "create":
        return `Creating ${filename}`;
      case "str_replace":
      case "insert":
        return `Editing ${filename}`;
      case "view":
        return `Reading ${filename}`;
      case "undo_edit":
        return `Undoing edit in ${filename}`;
    }
  }
  return toolName;
}

export function ToolCallBadge({ tool }: ToolCallBadgeProps) {
  const label = getFriendlyLabel(tool.toolName, tool.args);
  const isDone = tool.state === "result" && tool.result != null;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
