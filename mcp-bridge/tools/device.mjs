import { spawn } from "node:child_process";
import { audit, execAsync, textResult } from "../lib/guard.mjs";

function setClipboard(text) {
  return new Promise((resolve, reject) => {
    const p = spawn("termux-clipboard-set", [], { timeout: 5000 });
    let stderr = "";
    p.stderr.on("data", (d) => (stderr += d));
    p.on("error", reject);
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(stderr || `exit ${code}`))));
    p.stdin.end(text);
  });
}

export const deviceTools = [
  {
    name: "device_status",
    description: "Check Android battery %, temperature, RAM, CPU load, and storage.",
    inputSchema: { type: "object", properties: {} },
    handler: async () => {
      const [bat, mem, disk, up] = await Promise.all([
        execAsync("termux-battery-status", [], { timeout: 5000 }),
        execAsync("free", ["-h"], { timeout: 5000 }),
        execAsync("df", ["-h", process.env.HOME || "/data/user/0", "/sdcard"], { timeout: 5000 }),
        execAsync("uptime", [], { timeout: 5000 })
      ]);
      let battery = null;
      if (bat.ok) {
        try { battery = JSON.parse(bat.stdout); } catch { battery = bat.stdout.trim(); }
      } else {
        battery = { error: bat.stderr || "termux-api unavailable" };
      }
      return textResult({
        battery,
        uptime: up.stdout.trim(),
        memory: mem.stdout.trim(),
        storage: disk.stdout.trim()
      });
    }
  },
  {
    name: "device_notify",
    description: "Show an Android notification or toast via termux-api.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string" },
        content: { type: "string" },
        id: { type: "string", description: "Optional notification ID to update in-place" },
        priority: { type: "string", enum: ["default", "high", "low", "max", "min"] },
        toast: { type: "boolean", description: "Show a quick toast instead of notification" }
      },
      required: ["content"]
    },
    handler: async ({ title = "Pocket Studio", content, id, priority = "default", toast = false }) => {
      const res = toast
        ? await execAsync("termux-toast", [content], { timeout: 5000 })
        : await execAsync(
            "termux-notification",
            ["--title", title, "--content", content, "--priority", priority, ...(id ? ["--id", id] : [])],
            { timeout: 5000 }
          );
      return textResult({ ok: res.ok, toast, stderr: res.stderr }, !res.ok);
    }
  },
  {
    name: "clipboard_io",
    description: "Read from or write to the Android clipboard.",
    inputSchema: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["get", "set"] },
        text: { type: "string", description: "Text to copy when action is set" }
      },
      required: ["action"]
    },
    handler: async ({ action, text = "" }) => {
      if (action === "get") {
        const res = await execAsync("termux-clipboard-get", [], { timeout: 5000 });
        return textResult({ ok: res.ok, text: res.stdout, stderr: res.stderr }, !res.ok);
      }
      await setClipboard(text);
      audit("clipboard_set", { bytes: Buffer.byteLength(text) });
      return textResult({ ok: true, bytes: Buffer.byteLength(text) });
    }
  }
];
