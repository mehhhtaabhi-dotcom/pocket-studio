import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  BRIDGE_DIR, LOGS_DIR, safePath, assertShellEnabled, assertSafeCmd,
  assertNotProtectedSession, audit, execAsync, textResult
} from "../lib/guard.mjs";

const JOB_ID_RE = /^studio_[a-z0-9_]+$/;
const RUNNERS_FILE = path.join(BRIDGE_DIR, "runners.json");
const DISPATCH_SCRIPT = 'log="$1"; exitf="$2"; shift 2; "$@" >"$log" 2>&1; printf "%s\\n" "$?" >"$exitf"';
const CHECK_BINS = [
  "agy", "colab", "hyperframes", "ffmpeg", "ffprobe",
  "tmux", "node", "python3", "git", "blender", "kaggle", "termux-battery-status"
];

function loadRunners() {
  if (!fs.existsSync(RUNNERS_FILE)) return {};
  return JSON.parse(fs.readFileSync(RUNNERS_FILE, "utf8"));
}

export const shellTools = [
  {
    name: "run_cmd",
    description: "Run a guarded synchronous bash command in Termux (max 120s timeout).",
    inputSchema: {
      type: "object",
      properties: {
        command: { type: "string", description: "Bash command or pipeline to run" },
        workdir: { type: "string", description: "Working directory (default ~)" },
        timeout_sec: { type: "integer", description: "Timeout in seconds (1-120, default 30)" }
      },
      required: ["command"]
    },
    handler: async ({ command, workdir = "~", timeout_sec = 30 }) => {
      assertShellEnabled();
      if (typeof command !== "string" || !command.trim()) {
        throw new Error("command must be a non-empty string");
      }
      assertSafeCmd(command);
      const cwd = safePath(workdir);
      const ms = Math.max(1, Math.min(120, Number(timeout_sec) || 30)) * 1000;
      audit("run_cmd", { cwd, command });
      const res = await execAsync("bash", ["-lc", command], { cwd, timeout: ms });
      return textResult(res, !res.ok);
    }
  },
  {
    name: "check_studio_env",
    description: "Check Pocket Studio binaries, runners, and disk space.",
    inputSchema: { type: "object", properties: {} },
    handler: async () => {
      const bins = {};
      for (const b of CHECK_BINS) {
        const r = await execAsync("which", [b], { timeout: 5000 });
        bins[b] = r.ok ? r.stdout.trim() : null;
      }
      const dfTarget = process.env.HOME && fs.existsSync(process.env.HOME) ? process.env.HOME : "/";
      const df = await execAsync("df", ["-h", dfTarget], { timeout: 5000 });
      return textResult({ version: "2.1.0", bins, runners: Object.keys(loadRunners()), disk: df.stdout.trim() });
    }
  },
  {
    name: "dispatch_task",
    description: "Launch a long-running runner command in a detached tmux job.",
    inputSchema: {
      type: "object",
      properties: {
        runner: { type: "string", description: "Runner key from runners.json (e.g. bash, agy, colab, hyperframes, ffmpeg, python3, node, git, kaggle, blender)" },
        args: { type: "array", items: { type: "string" }, description: "CLI arguments for the runner" },
        workdir: { type: "string", description: "Working directory (default ~)" }
      },
      required: ["runner", "args"]
    },
    handler: async ({ runner, args, workdir = "~" }) => {
      assertShellEnabled();
      if (!Array.isArray(args)) throw new Error("args must be an array of strings");
      const safeArgs = args.map((a) => String(a));
      const runners = loadRunners();
      const bin = runners[runner];
      if (!bin) throw new Error(`Unknown runner '${runner}'. Allowed: ${Object.keys(runners).join(", ")}`);
      if (runner === "bash" || runner === "sh") assertSafeCmd(safeArgs.join(" "));
      const cwd = safePath(workdir);
      fs.mkdirSync(LOGS_DIR, { recursive: true });
      const jobId = `studio_${Date.now().toString(36)}_${crypto.randomBytes(2).toString("hex")}`;
      const logFile = path.join(LOGS_DIR, `${jobId}.log`);
      const exitFile = path.join(LOGS_DIR, `${jobId}.exit`);
      const res = await execAsync(
        "tmux",
        ["new-session", "-d", "-s", jobId, "-c", cwd, "bash", "-lc", DISPATCH_SCRIPT, "_", logFile, exitFile, bin, ...safeArgs],
        { timeout: 10000 }
      );
      if (!res.ok) return textResult({ error: res.stderr || "Failed to start tmux job" }, true);
      audit("dispatch_task", { jobId, runner, args: safeArgs, cwd });
      return textResult({ job_id: jobId, runner, workdir: cwd, log_file: logFile });
    }
  },
  {
    name: "list_tasks",
    description: "List active studio tmux jobs and recent job logs.",
    inputSchema: { type: "object", properties: {} },
    handler: async () => {
      const sess = await execAsync("tmux", ["list-sessions", "-F", "#{session_name}"], { timeout: 5000 });
      const active = sess.ok ? sess.stdout.split("\n").filter((s) => s.startsWith("studio_")) : [];
      let recent = [];
      if (fs.existsSync(LOGS_DIR)) {
        recent = fs.readdirSync(LOGS_DIR)
          .filter((f) => f.endsWith(".log"))
          .map((f) => f.replace(/\.log$/, ""))
          .sort()
          .slice(-15);
      }
      return textResult({ active_jobs: active, recent_jobs: recent });
    }
  },
  {
    name: "check_task",
    description: "Check status, exit code, and log tail for a dispatched job.",
    inputSchema: {
      type: "object",
      properties: {
        job_id: { type: "string" },
        lines: { type: "integer", description: "Tail lines (1-200, default 80)" }
      },
      required: ["job_id"]
    },
    handler: async ({ job_id, lines = 80 }) => {
      if (typeof job_id !== "string" || !JOB_ID_RE.test(job_id)) {
        throw new Error("Invalid job_id format (expected studio_<id>)");
      }
      const alive = (await execAsync("tmux", ["has-session", "-t", job_id], { timeout: 5000 })).ok;
      const logFile = path.join(LOGS_DIR, `${job_id}.log`);
      const exitFile = path.join(LOGS_DIR, `${job_id}.exit`);
      const exit_code = fs.existsSync(exitFile) ? Number(fs.readFileSync(exitFile, "utf8").trim()) : null;
      let tail = "";
      if (fs.existsSync(logFile)) {
        const all = fs.readFileSync(logFile, "utf8").split("\n");
        tail = all.slice(-Math.max(1, Math.min(200, Number(lines) || 80))).join("\n");
      }
      return textResult({ job_id, status: alive ? "running" : "finished", exit_code, tail });
    }
  },
  {
    name: "kill_task",
    description: "Stop a running tmux job (refuses mcp-server and mcp-tunnel).",
    inputSchema: {
      type: "object",
      properties: { job_id: { type: "string" } },
      required: ["job_id"]
    },
    handler: async ({ job_id }) => {
      await assertNotProtectedSession(job_id);
      const res = await execAsync("tmux", ["kill-session", "-t", String(job_id)], { timeout: 5000 });
      audit("kill_task", { job_id, ok: res.ok });
      return textResult({ ok: res.ok, job_id, stderr: res.stderr }, !res.ok);
    }
  }
];
