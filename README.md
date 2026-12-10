# Pocket Studio (Android Termux)

A smartphone-first 3D/AI video production studio running natively on **Android Termux**, combining an 18-tool Streamable HTTP MCP bridge (`pocket-studio-mcp`), **Antigravity CLI (`agy`)**, **Turnip/Vulkan GPU wrappers**, **HyperFrames / Three.js / Remotion / Blender** tooling, and a self-healing **5-Gate Production OS**.

## Repository Layout

| Path | Description |
| :--- | :--- |
| `mcp-bridge/` | Node.js Streamable HTTP MCP server (`127.0.0.1:8765`), 18 guarded Termux tools (including `preview_media`), `runners.example.json`, and the `start-bridge.sh` launcher. |
| `bin/` | Termux GPU & pipeline wrappers (`chromium-turnip`, `blender-gpu`, `remotion-mp4`, `lemo-node`, `studio-new-project`, `studio-clean`, `studio-bridge`, `soundbox-live`, `Colab`). |
| `studio-os/` | `AGENTS.md` (5-Gate protocol, 6-folder project contract, self-healing & escalation rules), `experience.md` (Termux/Turnip/FFmpeg lessons learned), `ESCALATION.template.md`, and `SOUNDBOX_PLAYBOOK.md`. |
| `vfx-kit/` | Lightweight VFX/shader kit build configuration (`package.json`, `build-kit.mjs`). |
| `config/` | Sanitized configuration templates (`mcp_config.example.json`, `agy-settings.example.json`). |

## Architecture: Cloud Brain + Local Engine

- **Cloud Brain (Gemini):** Research grounding (Gemini Notebook), Studio OS tracking (Google Sheets & Calendar), high-level creative direction, and remote execution via **Pocket Studio MCP** + **GitHub MCP**.
- **Local Engine (`agy` on Termux):** Reads `AGENTS.md` + `experience.md`, builds Three.js/HyperFrames/Blender scenes, renders on Turnip GPU or Colab T4, runs FFmpeg `-14.0 LUFS` mastering, and logs unresolved blockers to `ESCALATION.md` with `termux-notification` alerts.

## Quick Setup on Android Termux

1. **Install base packages:**
   ```bash
   pkg update && pkg install -y nodejs tmux cloudflared curl termux-api git openssh
   ```
   *(Also install the companion **Termux:API** Android app from F-Droid/GitHub for wake-lock, battery status, clipboard, and notifications.)*

2. **Install wrappers:**
   ```bash
   mkdir -p ~/bin ~/space-studio
   cp bin/* ~/bin/
   chmod +x ~/bin/Colab ~/bin/blender-gpu ~/bin/chromium-turnip ~/bin/lemo-node \
            ~/bin/remotion-mp4 ~/bin/soundbox-live ~/bin/studio-bridge \
            ~/bin/studio-clean ~/bin/studio-new-project
   ```

3. **Install Studio OS protocols:**
   ```bash
   cp studio-os/AGENTS.md studio-os/experience.md ~/space-studio/
   cp studio-os/ESCALATION.template.md ~/space-studio/ESCALATION.md
   ```

4. **Install Pocket Studio MCP Bridge:**
   ```bash
   cp -r mcp-bridge ~/space-studio/mcp-bridge
   chmod +x ~/space-studio/mcp-bridge/start-bridge.sh
   cp ~/space-studio/mcp-bridge/runners.example.json ~/space-studio/mcp-bridge/runners.json
   ```
   Edit `~/space-studio/mcp-bridge/runners.json` if any binary paths differ on your device.

5. **Configure `agy` MCP servers:**
   Copy `config/mcp_config.example.json` to `~/.gemini/config/mcp_config.json`, replace `YOUR_GITHUB_FINE_GRAINED_PAT` with your own fine-grained PAT, and run `chmod 600 ~/.gemini/config/mcp_config.json`.

---

## Connecting Pocket Studio MCP to the Gemini App

Use `start-bridge.sh` to keep Termux awake, start the local MCP server, open an HTTPS Cloudflare tunnel, and print your ready-to-paste connector URL.

### Step 1: Launch the Bridge in Termux

```bash
~/space-studio/mcp-bridge/start-bridge.sh start --copy
```

What this script does automatically:
- Acquires an Android **wake-lock** (`termux-wake-lock`) so Android does not suspend Termux in the background.
- Generates a random 32-character `.token` (`chmod 600`) on first run if one does not exist.
- Starts `node server.mjs` inside a detached `tmux` session named **`mcp-server`** (`127.0.0.1:8765`) and verifies `/health`.
- Starts `cloudflared` inside a detached `tmux` session named **`mcp-tunnel`** pointing at your local port (`127.0.0.1:8765`).
- Prints (and with `--copy`, copies to clipboard) your private connector URL in this format:
  ```text
  https://<your-tunnel-host>/<YOUR_TOKEN>/mcp
  ```

### Step 2: Add as a Custom Connector in Gemini

1. Open **Gemini** (Web or App) and go to **Settings → Connected Apps / Connectors** (or **MCP Servers / Custom Connectors**).
2. Choose **Add custom MCP server / connector**.
3. Fill in the connection fields:
   - **Name:** `Pocket Studio MCP`
   - **Server URL (Path-Token Auth — Easiest):** Paste the full `https://<your-tunnel-host>/<YOUR_TOKEN>/mcp` URL printed by `start-bridge.sh`.
   - **Authentication:** `None` *(the secret token in the URL path authenticates each request via constant-time verification in `server.mjs`)*.
   - **Alternative (Bearer Header Auth):** If your client supports custom headers, use `https://<your-tunnel-host>/mcp` as the URL and set header `Authorization: Bearer <YOUR_TOKEN>`.
4. Save and enable the connector.

### Step 3: Verify Live Connection

In a Gemini chat with **Pocket Studio MCP** toggled **ON**, ask:

```text
Run check_studio_env and device_status on Pocket Studio MCP.
```

Gemini should return your Termux binary paths, free storage, battery %, and RAM usage.

### Daily Bridge Commands

| Command | Action |
| :--- | :--- |
| `~/space-studio/mcp-bridge/start-bridge.sh` | Start wake-lock, `mcp-server`, and `mcp-tunnel` (safe to re-run; skips already running sessions). |
| `~/space-studio/mcp-bridge/start-bridge.sh status` | Check server health and tunnel state without printing your secret token. |
| `~/space-studio/mcp-bridge/start-bridge.sh url --copy` | Print and copy the active Gemini Connector URL. |
| `~/space-studio/mcp-bridge/start-bridge.sh reload-server` | Reload only `mcp-server` after code updates while keeping the existing `mcp-tunnel` URL intact. |
| `~/space-studio/mcp-bridge/start-bridge.sh restart` | Restart both tmux sessions and issue a fresh tunnel URL. |
| `~/space-studio/mcp-bridge/start-bridge.sh stop` | Stop both tmux sessions and release wake-lock. |

### In-Chat Media Previews (`preview_media`)

Ask Gemini to preview any rendered still, MP4, or audio stem (e.g., *"Preview `/sdcard/SpaceStudio/Projects/.../06_Render/master.mp4`"*):
- **Images:** Returns a downscaled inline MCP image + full-resolution HTTPS viewer link.
- **Videos:** Returns a fast 3×3 keyframe contact sheet (`mode: "contact_sheet"` / `"auto"`) or single frame at any timestamp (`mode: "frame", timestamp_sec: 12`), `ffprobe` stats, and an expiring HTTPS HTML5 `<video>` player with HTTP `206` byte-range scrubbing.
- **Audio:** Returns a waveform preview + `ffprobe` stats + expiring HTML5 `<audio>` player link.
- **Security:** Preview links use random 128-bit IDs (`/view/<id>`, `/stream/<id>`) that auto-expire (`ttl_minutes`: default 30, max 120) and never expose your master `.token` or raw Termux paths.

> **Tip on Tunnel URLs:** Cloudflare Quick Tunnels generate a new random subdomain whenever `mcp-tunnel` restarts, so update the URL in Gemini's connector settings after a restart. For a permanent URL that never changes, replace the `cloudflared` command with a Cloudflare Named Tunnel bound to your own domain.

---

## 5-Gate Production Workflow

1. **Gate 1 — Research & Pre-Production:** Run `studio-new-project <NN_project-slug>` to scaffold `/sdcard/SpaceStudio/Projects/<NN_project-slug>/{01_Assets_Materials,02_Scripts_Docs,03_Music_SFX/VO,04_Files,05_Logs,06_Render}` and seed `STATUS.md`.
2. **Gate 2 — Visual Look-Dev & Stills:** Build in isolation passes, pass `hyperframes lint`, and approve GPU snapshot stills before full renders.
3. **Gate 3 — Picture Lock & Overlays:** Lock silent visual cuts + verified 3–4 word burned subtitles in `06_Render/`.
4. **Gate 4 — Sound Design, Score & Mastering:** Resample stems to `48000 Hz` stereo, carve vocal pocket, split streams around true silence, master to `-14.0 LUFS` (`TP=-1.5`, `LRA=9`).
5. **Gate 5 — Publish, Backup & Prune:** Back up with `rclone copy` (never `rclone sync`), prune local scratch builds, and close out the episode.

## Security Note

Never commit `.token`, `.env`, `audit.log`, `rclone.conf`, SSH private keys, live `~/.gemini/config/mcp_config.json`, or active Cloudflare Quick Tunnel URLs. All real secrets are blocked via `.gitignore`.
