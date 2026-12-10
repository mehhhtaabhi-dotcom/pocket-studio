# Pocket Studio (Android Termux)

A smartphone-first 3D/AI video production studio running natively on **Android Termux**, combining a 17-tool Streamable HTTP MCP bridge (`pocket-studio-mcp`), **Antigravity CLI (`agy`)**, **Turnip/Vulkan GPU wrappers**, **HyperFrames / Three.js / Remotion / Blender** tooling, and a self-healing **5-Gate Production OS**.

## Repository Layout

| Path | Description |
| :--- | :--- |
| `mcp-bridge/` | Node.js Streamable HTTP MCP server (`127.0.0.1:8765`) exposing 17 guarded filesystem, shell, `tmux`, job-runner, and Android device tools. |
| `bin/` | Termux GPU & pipeline wrappers (`chromium-turnip`, `blender-gpu`, `remotion-mp4`, `lemo-node`, `studio-new-project`, `studio-clean`, `studio-bridge`, `soundbox-live`, `Colab`). |
| `studio-os/` | `AGENTS.md` (5-Gate protocol, 6-folder project contract, self-healing & escalation rules), `experience.md` (Termux/Turnip/FFmpeg lessons learned), `ESCALATION.template.md`, and `SOUNDBOX_PLAYBOOK.md`. |
| `vfx-kit/` | Lightweight VFX/shader kit build configuration (`package.json`, `build-kit.mjs`). |
| `config/` | Sanitized configuration templates (`mcp_config.example.json`, `agy-settings.example.json`). |

## Architecture: Cloud Brain + Local Engine

- **Cloud Brain (Gemini):** Research grounding (Gemini Notebook), Studio OS tracking (Google Sheets & Calendar), high-level creative direction, and remote execution via **Pocket Studio MCP** + **GitHub MCP**.
- **Local Engine (`agy` on Termux):** Reads `AGENTS.md` + `experience.md`, builds Three.js/HyperFrames/Blender scenes, renders on Turnip GPU or Colab T4, runs FFmpeg `-14.0 LUFS` mastering, and logs unresolved blockers to `ESCALATION.md` with `termux-notification` alerts.

## Quick Setup on Android Termux

1. **Install wrappers:**
   ```bash
   mkdir -p ~/bin ~/space-studio
   cp bin/* ~/bin/
   chmod +x ~/bin/Colab ~/bin/blender-gpu ~/bin/chromium-turnip ~/bin/lemo-node \
            ~/bin/remotion-mp4 ~/bin/soundbox-live ~/bin/studio-bridge \
            ~/bin/studio-clean ~/bin/studio-new-project
   ```
2. **Install Studio OS protocols:**
   ```bash
   cp studio-os/AGENTS.md studio-os/experience.md ~/space-studio/
   cp studio-os/ESCALATION.template.md ~/space-studio/ESCALATION.md
   ```
3. **Configure Pocket Studio MCP Bridge:**
   ```bash
   cp -r mcp-bridge ~/space-studio/mcp-bridge
   cp ~/space-studio/mcp-bridge/runners.example.json ~/space-studio/mcp-bridge/runners.json
   openssl rand -hex 16 > ~/space-studio/mcp-bridge/.token
   chmod 600 ~/space-studio/mcp-bridge/.token
   ```
   Start `node ~/space-studio/mcp-bridge/server.mjs` inside `tmux` (`mcp-server`) and expose it over HTTPS via `cloudflared` (`mcp-tunnel`).
4. **Configure `agy` MCP servers:**
   Copy `config/mcp_config.example.json` to `~/.gemini/config/mcp_config.json`, replace `YOUR_GITHUB_FINE_GRAINED_PAT` with your own fine-grained PAT, and run `chmod 600 ~/.gemini/config/mcp_config.json`.

## 5-Gate Production Workflow

1. **Gate 1 — Research & Pre-Production:** Run `studio-new-project <NN_project-slug>` to scaffold `/sdcard/SpaceStudio/Projects/<NN_project-slug>/{01_Assets_Materials,02_Scripts_Docs,03_Music_SFX/VO,04_Files,05_Logs,06_Render}` and seed `STATUS.md`.
2. **Gate 2 — Visual Look-Dev & Stills:** Build in isolation passes, pass `hyperframes lint`, and approve GPU snapshot stills before full renders.
3. **Gate 3 — Picture Lock & Overlays:** Lock silent visual cuts + verified 3–4 word burned subtitles in `06_Render/`.
4. **Gate 4 — Sound Design, Score & Mastering:** Resample stems to `48000 Hz` stereo, carve vocal pocket, split streams around true silence, master to `-14.0 LUFS` (`TP=-1.5`, `LRA=9`).
5. **Gate 5 — Publish, Backup & Prune:** Back up with `rclone copy` (never `rclone sync`), prune local scratch builds, and close out the episode.

## Security Note

Never commit `.token`, `.env`, `audit.log`, `rclone.conf`, SSH private keys, or live `~/.gemini/config/mcp_config.json`. All real secrets are blocked via `.gitignore`.
