import fs from "node:fs";
import path from "node:path";
import { HOME, BRIDGE_DIR, safePath, audit, clip, textResult } from "../lib/guard.mjs";

const PROTECTED_DIRS = new Set([HOME, "/sdcard", "/storage/emulated/0", BRIDGE_DIR]);

export const fsTools = [
  {
    name: "fs_list",
    description: "List files and folders in a Termux or /sdcard directory.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Directory path (default ~)" },
        show_hidden: { type: "boolean", description: "Include dotfiles" },
        max_entries: { type: "integer", description: "Max entries (default 200)" }
      }
    },
    handler: async ({ path: dir = "~", show_hidden = false, max_entries = 200 }) => {
      const target = safePath(dir);
      const entries = fs.readdirSync(target, { withFileTypes: true })
        .filter((e) => show_hidden || !e.name.startsWith("."))
        .slice(0, Math.min(max_entries, 500))
        .map((e) => {
          const full = path.join(target, e.name);
          let size = 0, mtime = "";
          try {
            const st = fs.lstatSync(full);
            size = st.size;
            mtime = st.mtime.toISOString();
          } catch {}
          const type = e.isDirectory() ? "dir" : e.isSymbolicLink() ? "link" : "file";
          return { name: e.name, type, size, mtime };
        });
      return textResult({ path: target, count: entries.length, entries });
    }
  },
  {
    name: "fs_read",
    description: "Read a text file with optional 1-based line range.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string" },
        start_line: { type: "integer", description: "1-based start line (default 1)" },
        end_line: { type: "integer", description: "1-based end line (default 200)" }
      },
      required: ["path"]
    },
    handler: async ({ path: file, start_line = 1, end_line = 200 }) => {
      const target = safePath(file);
      const lines = fs.readFileSync(target, "utf8").split("\n");
      const s = Math.max(1, start_line);
      const e = Math.min(lines.length, Math.max(s, end_line));
      return textResult({
        path: target,
        total_lines: lines.length,
        start_line: s,
        end_line: e,
        content: clip(lines.slice(s - 1, e).join("\n"))
      });
    }
  },
  {
    name: "fs_write",
    description: "Create, overwrite, or append to a file (auto-creates parent folders).",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string" },
        content: { type: "string" },
        append: { type: "boolean", description: "Append instead of overwrite" }
      },
      required: ["path", "content"]
    },
    handler: async ({ path: file, content, append = false }) => {
      const target = safePath(file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      if (append) fs.appendFileSync(target, content, "utf8");
      else fs.writeFileSync(target, content, "utf8");
      audit("fs_write", { target, append, bytes: Buffer.byteLength(content) });
      return textResult({ ok: true, path: target, append, bytes: Buffer.byteLength(content) });
    }
  },
  {
    name: "fs_patch",
    description: "Targeted find-and-replace edit on an existing file.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string" },
        find: { type: "string" },
        replace: { type: "string" },
        replace_all: { type: "boolean" }
      },
      required: ["path", "find", "replace"]
    },
    handler: async ({ path: file, find, replace, replace_all = false }) => {
      const target = safePath(file);
      const raw = fs.readFileSync(target, "utf8");
      const count = raw.split(find).length - 1;
      if (count === 0) return textResult({ error: "Pattern not found", path: target }, true);
      if (count > 1 && !replace_all) {
        return textResult({ error: `Found ${count} matches; add context or set replace_all: true` }, true);
      }
      const next = replace_all ? raw.split(find).join(replace) : raw.replace(find, () => replace);
      fs.writeFileSync(target, next, "utf8");
      audit("fs_patch", { target, replacements: replace_all ? count : 1 });
      return textResult({ ok: true, path: target, replacements: replace_all ? count : 1 });
    }
  },
  {
    name: "fs_manage",
    description: "Run mkdir, mv, cp, or rm within allowed Termux/sdcard roots.",
    inputSchema: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["mkdir", "mv", "cp", "rm"] },
        path: { type: "string" },
        dest: { type: "string", description: "Destination path for mv/cp" },
        recursive: { type: "boolean", description: "Required for non-empty dir rm or cp" }
      },
      required: ["action", "path"]
    },
    handler: async ({ action, path: p, dest, recursive = false }) => {
      const src = safePath(p);
      if (action === "mkdir") {
        fs.mkdirSync(src, { recursive: true });
      } else if (action === "mv") {
        if (!dest) throw new Error("dest is required for mv");
        const dst = safePath(dest);
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        fs.renameSync(src, dst);
      } else if (action === "cp") {
        if (!dest) throw new Error("dest is required for cp");
        const dst = safePath(dest);
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        fs.cpSync(src, dst, { recursive });
      } else if (action === "rm") {
        if (PROTECTED_DIRS.has(src)) throw new Error(`Refused to remove protected dir: ${src}`);
        fs.rmSync(src, { recursive, force: false });
      }
      audit("fs_manage", { action, src, dest, recursive });
      return textResult({ ok: true, action, path: src, dest });
    }
  }
];
