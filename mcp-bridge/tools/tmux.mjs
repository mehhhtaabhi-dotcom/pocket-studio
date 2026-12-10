import {
  PROTECTED_TMUX, assertSafeCmd, assertNotProtectedSession,
  audit, execAsync, textResult
} from "../lib/guard.mjs";

export const tmuxTools = [
  {
    name: "tmux_list",
    description: "List all tmux sessions, windows, and panes in Termux.",
    inputSchema: { type: "object", properties: {} },
    handler: async () => {
      const fmt = "#{session_name}|#{window_index}|#{window_name}|#{pane_index}|#{pane_current_command}|#{pane_current_path}";
      const res = await execAsync("tmux", ["list-panes", "-a", "-F", fmt], { timeout: 5000 });
      if (!res.ok) return textResult({ error: res.stderr || "No tmux server running" }, true);
      const panes = res.stdout.trim().split("\n").filter(Boolean).map((line) => {
        const [session, win_idx, win_name, pane_idx, cmd, cwd] = line.split("|");
        return {
          target: `${session}:${win_idx}.${pane_idx}`,
          session, win_name, cmd, cwd,
          protected: PROTECTED_TMUX.has(session)
        };
      });
      return textResult({ count: panes.length, panes });
    }
  },
  {
    name: "tmux_read",
    description: "Capture recent terminal output from any tmux pane.",
    inputSchema: {
      type: "object",
      properties: {
        target: { type: "string", description: "Session or target (e.g. main:0.0)" },
        lines: { type: "integer", description: "Lines to capture (1-300, default 80)" }
      },
      required: ["target"]
    },
    handler: async ({ target, lines = 80 }) => {
      const n = Math.max(1, Math.min(300, lines));
      const res = await execAsync("tmux", ["capture-pane", "-p", "-t", target, "-S", `-${n}`], { timeout: 5000 });
      if (!res.ok) return textResult({ error: res.stderr }, true);
      return textResult({ target, output: res.stdout });
    }
  },
  {
    name: "tmux_send",
    description: "Send literal text and/or control keys (e.g. C-c, Enter) to a tmux pane.",
    inputSchema: {
      type: "object",
      properties: {
        target: { type: "string", description: "Target session/window/pane" },
        text: { type: "string", description: "Literal text to type" },
        enter: { type: "boolean", description: "Press Enter after text (default true)" },
        keys: { type: "array", items: { type: "string" }, description: "Special keys like C-c, Enter, Up" }
      },
      required: ["target"]
    },
    handler: async ({ target, text = "", enter = true, keys = [] }) => {
      assertNotProtectedSession(target);
      if (text) {
        assertSafeCmd(text);
        const r = await execAsync("tmux", ["send-keys", "-t", target, "-l", text], { timeout: 5000 });
        if (!r.ok) return textResult({ error: r.stderr }, true);
        if (enter) await execAsync("tmux", ["send-keys", "-t", target, "Enter"], { timeout: 5000 });
      }
      for (const k of keys) {
        const r = await execAsync("tmux", ["send-keys", "-t", target, k], { timeout: 5000 });
        if (!r.ok) return textResult({ error: r.stderr, key: k }, true);
      }
      audit("tmux_send", { target, text, enter, keys });
      return textResult({ ok: true, target, sent_text: Boolean(text), keys });
    }
  }
];
