import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";

export const HOME = process.env.HOME || "/data/data/com.termux/files/home";
export const BRIDGE_DIR = path.join(HOME, "space-studio", "mcp-bridge");
export const LOGS_DIR = path.join(BRIDGE_DIR, "logs");
export const TOKEN_FILE = path.join(BRIDGE_DIR, ".token");
export const AUDIT_LOG = path.join(BRIDGE_DIR, "audit.log");
export const PROTECTED_TMUX = new Set(["mcp-server", "mcp-tunnel"]);

const ALLOWED_ROOTS = [
  HOME,
  "/sdcard",
  "/storage/emulated/0",
  "/data/data/com.termux/files/usr/tmp"
];

const BLOCKED_CMD = [
  /\brm\s+(-[a-zA-Z]*[rf][a-zA-Z]*\s+)*(\/|~|\$HOME|\/sdcard|\/storage\/emulated\/0)(\s|$)/,
  /\brm\b.*\.token\b/,
  /\b(mkfs|dd\s+if=|reboot|shutdown|poweroff)\b/,
  /:\(\)\s*\{.*:\|:&\s*\}\s*;:/,
  /\btmux\s+(kill-server|kill-session\s+-t\s+(mcp-server|mcp-tunnel))\b/,
  /\b(pkill|killall)\s+(-9\s+)?(node|cloudflared|tmux)\b/
];

export function safePath(input = "~") {
  const expanded = String(input).replace(/^~(?=\/|$)/, HOME);
  const resolved = path.resolve(HOME, expanded);
  if (resolved === TOKEN_FILE) throw new Error("Access to .token is blocked");
  const ok = ALLOWED_ROOTS.some((r) => resolved === r || resolved.startsWith(r + "/"));
  if (!ok) throw new Error(`Path outside allowed roots: ${resolved}`);
  return resolved;
}

export function assertSafeCmd(cmd) {
  for (const re of BLOCKED_CMD) {
    if (re.test(cmd)) throw new Error(`Blocked by safety guard: ${re}`);
  }
}

export function assertNotProtectedSession(target) {
  const sess = String(target || "").split(":")[0].trim();
  if (PROTECTED_TMUX.has(sess)) {
    throw new Error(`Refused: tmux session '${sess}' is protected`);
  }
}

export function audit(tool, details) {
  try {
    const line = JSON.stringify({ ts: new Date().toISOString(), tool, details });
    fs.appendFileSync(AUDIT_LOG, line + "\n");
  } catch {}
}

export function clip(str, max = 16000) {
  const s = String(str ?? "");
  return s.length > max ? s.slice(0, max) + `\n...[truncated ${s.length - max} chars]` : s;
}

export function shQuote(s) {
  return "'" + String(s).replace(/'/g, "'\\''") + "'";
}

export function execAsync(file, args = [], opts = {}) {
  return new Promise((resolve) => {
    execFile(
      file,
      args,
      { timeout: opts.timeout ?? 30000, maxBuffer: 4 * 1024 * 1024, cwd: opts.cwd, env: process.env },
      (err, stdout, stderr) => {
        resolve({
          ok: !err,
          code: err ? (typeof err.code === "number" ? err.code : 1) : 0,
          timed_out: Boolean(err?.killed),
          stdout: clip(stdout),
          stderr: clip(stderr || (err && !stderr ? err.message : ""))
        });
      }
    );
  });
}

export function textResult(data, isError = false) {
  const text = typeof data === "string" ? data : JSON.stringify(data, null, 2);
  return { content: [{ type: "text", text }], isError };
}
