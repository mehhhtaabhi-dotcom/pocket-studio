<div align="center">

<img src="assets/banner.svg" alt="Pocket Studio — Build Cinematic 3D & AI Films Entirely From Your Phone" width="100%" />

<br />
<br />

[![Android Termux](https://img.shields.io/badge/Android-Termux-0f172a?style=for-the-badge&logo=android&logoColor=22d3ee&labelColor=090d1f)](https://termux.dev/)
[![Three.js](https://img.shields.io/badge/3D-Three.js-1e1b4b?style=for-the-badge&logo=threedotjs&logoColor=a78bfa&labelColor=090d1f)](https://threejs.org/)
[![HyperFrames](https://img.shields.io/badge/Motion-HyperFrames-0c2d48?style=for-the-badge&logo=googlechrome&logoColor=38bdf8&labelColor=090d1f)](https://github.com/heygen-com/hyperframes)
[![Blender](https://img.shields.io/badge/Render-Blender_GPU-29190b?style=for-the-badge&logo=blender&logoColor=f59e0b&labelColor=090d1f)](https://www.blender.org/)
[![MCP v2.1](https://img.shields.io/badge/MCP_v2.1-18_Tools-132a2e?style=for-the-badge&logo=nodedotjs&logoColor=22d3ee&labelColor=090d1f)](mcp-bridge/)
[![FFmpeg](https://img.shields.io/badge/Mastering-FFmpeg_--14_LUFS-1e293b?style=for-the-badge&logo=ffmpeg&logoColor=38bdf8&labelColor=090d1f)](https://ffmpeg.org/)
[![YouTube Showcase](https://img.shields.io/badge/Watch-Final_Short-3b0d14?style=for-the-badge&logo=youtube&logoColor=ff4d4f&labelColor=090d1f)](https://youtube.com/shorts/D72w7Lrgavo?feature=share)

<p>
  <a href="#-welcome--what-is-pocket-studio"><b>What Is This?</b></a> &nbsp;&bull;&nbsp;
  <a href="#-proven-result-made-100-with-pocket-studio"><b>Watch Proof</b></a> &nbsp;&bull;&nbsp;
  <a href="#-how-it-works-in-5-seconds"><b>Architecture</b></a> &nbsp;&bull;&nbsp;
  <a href="#-creative--technical-stack"><b>Full Stack</b></a> &nbsp;&bull;&nbsp;
  <a href="#-minimum-android-specs--chipset-compatibility"><b>Android Specs</b></a> &nbsp;&bull;&nbsp;
  <a href="#-quick-start-for-beginners"><b>Beginner Setup</b></a>
</p>

</div>

---

## ✨ Welcome — What Is Pocket Studio?

**Welcome to Pocket Studio!** This repository exists to prove one simple idea:

> **You do not need an expensive desktop workstation, a high-end GPU rig, or a traditional studio to direct, animate, score, and master cinematic 3D documentaries.**

Everything here runs from an **Android smartphone** using **Termux** (a free Linux terminal app on Android), **AI coding & creative agents**, and **free cloud GPUs** when heavy rendering is needed. Instead of manually fighting complex desktop timelines, you act as the **Creative Director** inside the **Gemini App**, while Gemini talks directly to your phone through **Pocket Studio MCP** to write 3D scenes, render frames, synthesize sound effects, master audio to YouTube loudness standards, and even send live previews right back into your chat.

> [!TIP]
> **New to Termux, MCP, or GitHub? You're in the right place!**
> - **Termux** turns your Android phone into a real mini-Linux workstation where tools like Node.js, FFmpeg, Blender, and Three.js can run natively.
> - **MCP (Model Context Protocol)** is simply a secure bridge that lets the Gemini App press buttons, read files, and preview renders on your phone for you.
> - **Antigravity CLI (`agy`)** is your local AI engineer running inside Termux to build and debug code scenes autonomously.

### 🎯 Who Is This For?
- **Smartphone-only filmmakers & storytellers** who want studio-grade 3D visuals and sound without owning a high-end PC.
- **Science, space, and educational Shorts creators** building documentary explainers with accurate overlays, smooth camera choreography, and crisp subtitles.
- **Complete beginners** curious about how AI agents can automate real video pipelines — all heavy terminal setup is neatly tucked into step-by-step dropdowns below.
- **Developers & indie builders** who want a battle-tested mobile MCP server, GPU wrapper scripts, and a self-healing production workflow.

---

## 🎬 Proven Result: Made 100% With Pocket Studio

This isn't a theoretical concept — here is a complete, broadcast-mastered cosmic documentary Short built, animated, scored, subtitled, and mastered through the **Pocket Studio** pipeline on an Android phone:

<div align="center">

<a href="https://youtube.com/shorts/D72w7Lrgavo?feature=share" target="_blank">
  <img src="https://img.youtube.com/vi/D72w7Lrgavo/hqdefault.jpg" alt="Watch the Final Result — Built with Pocket Studio on YouTube Shorts" width="480" />
</a>

<br />

[![▶ Watch the Final Result on YouTube Shorts](https://img.shields.io/badge/%E2%96%B6_Watch_the_Final_Result-YouTube_Shorts-ff0033?style=for-the-badge&logo=youtube&logoColor=white)](https://youtube.com/shorts/D72w7Lrgavo?feature=share)
[![Subscribe on YouTube](https://img.shields.io/badge/Subscribe-@spacetime.frames-1e1b4b?style=for-the-badge&logo=youtube&logoColor=ff4d4f)](https://youtube.com/@spacetime.frames?si=96DSNClkDrQWrNvc)

<!--
  OPTIONAL INLINE AUTO-PLAYING VIDEO SLOT:
  GitHub READMEs support native inline MP4 players via GitHub user-attachment URLs!
  To enable an inline player right here, drag-and-drop a short MP4 teaser into any GitHub
  issue comment, copy the generated `https://github.com/user-attachments/assets/...` URL,
  and uncomment the block below:

  <video src="https://github.com/user-attachments/assets/YOUR-UPLOADED-CLIP-ID" controls="controls" muted="muted" width="360"></video>
-->

<br />

> 💛 **Enjoyed what a smartphone can pull off?**
> [**Subscribe to @spacetime.frames on YouTube**](https://youtube.com/@spacetime.frames?si=96DSNClkDrQWrNvc) if you love the work, and **Star ⭐ this repository** if you're inspired or building from your phone too!

</div>

---

## 🧠 How It Works in 5 Seconds

Pocket Studio splits filmmaking into two halves: a **Cloud Brain** (Gemini) that thinks, plans, and reviews, and a **Local Engine** (your Android phone in Termux) that builds, renders, and masters.

<div align="center">
  <img src="assets/architecture.svg" alt="Pocket Studio Architecture — Gemini App (Cloud Brain) connected via Pocket Studio MCP to Android Termux + agy, local 3D/audio pipeline, Cloud GPUs, and Final Mastered Film with preview_media feedback" width="100%" />
</div>

> [!NOTE]
> **Why this architecture feels like magic on mobile:** You never have to leave Gemini chat to check if a render, subtitle alignment, or audio waveform looks right. With **`preview_media`**, your phone sends back a compact inline preview plus an expiring 1-tap HTTPS HTML5 player link with smooth video scrubbing.

---

## 🛠️ Creative & Technical Stack

Every department of a real film studio is mapped to lightweight, smartphone-friendly tools — here is **what we use and why**:

| Department | Tools We Use | Why We Use It |
| :--- | :--- | :--- |
| **🌌 3D & Video Visuals** | **Three.js**, **HyperFrames**, **Remotion**, **Blender** (Turnip/Vulkan GPU on Termux + **Google Colab / Kaggle T4** GPU offload), **FFmpeg**, **Google Flow (Veo 3.1)**, **Canva** | Deterministic code-driven 3D space scenes, smooth camera choreography, shader-based nebulae/black holes, cloud-rendered Cycles shots when heavy raytracing is needed, plus generative visuals and thumbnails. |
| **🔊 Sound Design (SFX & Foley)** | **Earshot** (CPU procedural SFX on Termux), **Soundbox / Mirli** (AI SFX & ambience on Colab T4 via MCP), **FFmpeg** (`-14.0 LUFS` mastering) | Custom sci-fi impacts, swells, and organic ambience generated without hunting generic stock libraries, then loudness-mastered cleanly to YouTube specs (`-14.0 LUFS`, `-1.5 dBTP`). |
| **🎵 Music & Film Scoring** | **Google Flow Music (Lyria 3.5)** | Atmospheric documentary drones, pulse synthesizers, and narrative chapter cues sculpted around dialogue with intentional moments of acoustic silence. |
| **🎙️ Voiceover & Subtitles** | **Google AI Studio Speech Playground (Gemini TTS)** + automated FFmpeg subtitle burn-in | Emotionally paced documentary narration paired with crisp, readable 3–4 word captions locked to frame-accurate timestamps. |
| **🤖 Automation & Remote Control** | **Gemini App**, **Pocket Studio MCP v2.1 (18 tools)**, **Antigravity CLI (`agy`)**, **tmux**, **Cloudflare Tunnel** | Full hands-free orchestration from Gemini chat — file editing, background job dispatch, battery/storage checks, Android toast notifications, and instant `preview_media` inspection. |

### 🧩 Make It Yours — Extendable & No Fixed Workflow

> [!TIP]
> **There is no fixed workflow in Pocket Studio!** Treat this repository as a modular starting kit, not a rigid rulebook.
> - **Upgrade Anytime with Skills, Connectors & Plugins:** Beyond the tools listed above, you can install additional **skills**, **MCP connectors** (such as GitHub, Canva, Google Workspace, Soundbox/Mirli, or your own custom servers), and **plugins** on both **`agy`** and the **Gemini App** to unlock new superpowers.
> - **Customize Everything to Fit Your Style:** Swap renderers, audio generators, editing tools, folder layouts, or production gates however you like — whether you create 3D space documentaries, 2D motion explainers, music visualizers, podcasts, or automated coding workflows.

---

## 📱 Minimum Android Specs & Chipset Compatibility

Pocket Studio is designed to run on a wide range of Android smartphones — **you don't need a flagship gaming phone**, and it works across both **Snapdragon** and **non-Snapdragon** devices (and also runs on standard Linux/macOS machines):

| Requirement | Minimum | Recommended | Notes |
| :--- | :--- | :--- | :--- |
| **Android Version** | Android 10 (64-bit `arm64-v8a`) | Android 12 – 15+ | Install **Termux** & **Termux:API** from F-Droid or GitHub. |
| **RAM** | **6 GB** | **8 GB – 12 GB+** | Keeps Node.js, headless Chromium, `agy`, and FFmpeg running smoothly without background kills. |
| **Free Storage** | **10 GB** | **20 GB+** | Covers Termux packages, Chromium/Blender binaries, intermediate frames, and mastered renders. |
| **Snapdragon Devices (Adreno GPU)** | Snapdragon 6xx / 7xx / 8xx | Snapdragon 870 / 8xx / 8 Gen series | **Best local 3D performance:** supports open-source **Mesa Turnip/Vulkan** hardware acceleration (`chromium-turnip`, `blender-gpu`) directly inside Termux. |
| **Other Chipsets (MediaTek, Exynos, Tensor, etc.)** | Any 64-bit octa-core SoC | Mid-range or higher (Dimensity, Tensor, Exynos) | **Fully supported!** Run the entire MCP bridge, `agy`, FFmpeg, Earshot, and lightweight 2D/CPU renders locally, and offload heavy 3D/Cycles/AI SFX jobs to **free Cloud GPUs (Google Colab / Kaggle T4)** or use Chromium CPU (`SwiftShader`) fallback where Turnip isn't available. |

> [!NOTE]
> **Stability Tip for Android 12+:** Disable battery optimization for Termux (set to *Unrestricted*), use `start-bridge.sh` to hold `termux-wake-lock`, and if Android aggressively terminates background Termux shells, disable the **Phantom Process Killer** in Developer Options (`Disable child process restrictions`).

---

## 📦 Repository Layout

| Folder / File | What's Inside |
| :--- | :--- |
| `mcp-bridge/` | Node.js Streamable HTTP MCP server (**v2.1.0**, **18 tools** including `preview_media`), `runners.example.json`, and the `start-bridge.sh` launcher. |
| `bin/` | Portable Termux/Linux GPU, monitoring & pipeline wrappers: `chromium-turnip`, `blender-gpu`, `remotion-mp4`, `lemo-node`, `studio-hud` + `studio-hud-daemon.mjs`, `studio-reap-chrome`, `studio-new-project`, `studio-clean`, `studio-bridge`, `soundbox-live`, `Colab`. |
| `studio-os/` | The self-healing Studio OS brain: `AGENTS.md` (5-Gate protocol & 6-folder project contract), `experience.md` (real Termux/Turnip/FFmpeg lessons learned), `ESCALATION.template.md`, and `SOUNDBOX_PLAYBOOK.md`. |
| `vfx-kit/` | Lightweight ESM VFX/shader kit build configuration (`package.json`, `build-kit.mjs`). |
| `config/` | Sanitized configuration templates (`mcp_config.example.json`, `agy-settings.example.json`). |
| `assets/` | Visual branding & diagram assets (`banner.svg`, `architecture.svg`). |

---

## 🚀 Quick Start for Beginners

You can get Pocket Studio running on Android in **three simple phases**:
1. **Install Termux & copy the Pocket Studio scripts** onto your phone.
2. **Launch the MCP Bridge** (`start-bridge.sh`) to generate your private connector URL.
3. **Paste the URL into the Gemini App** and start directing from chat.

> [!TIP]
> Click any section below to expand the exact copy-paste commands. If you're just exploring for inspiration, feel free to skim!

<details>
<summary><b>📥 Phase 1 — Install Pocket Studio on Android Termux (5 min)</b></summary>

<br />

1. **Install [Termux](https://f-droid.org/packages/com.termux/) and [Termux:API](https://f-droid.org/packages/com.termux.api/)** from F-Droid or GitHub *(avoid the outdated Play Store build)*.
2. **Install base packages inside Termux:**
   ```bash
   pkg update && pkg install -y nodejs tmux cloudflared curl termux-api git openssh ffmpeg
   ```
3. **Clone this repository & install the pipeline wrappers:**
   ```bash
   git clone https://github.com/mehhhtaabhi-dotcom/pocket-studio.git ~/pocket-studio
   cd ~/pocket-studio

   mkdir -p ~/bin ~/space-studio
   cp bin/* ~/bin/
   chmod +x ~/bin/Colab ~/bin/blender-gpu ~/bin/chromium-turnip ~/bin/lemo-node \
            ~/bin/remotion-mp4 ~/bin/soundbox-live ~/bin/studio-bridge \
            ~/bin/studio-clean ~/bin/studio-hud ~/bin/studio-hud-daemon.mjs \
            ~/bin/studio-new-project ~/bin/studio-reap-chrome
   ```
4. **Install Studio OS protocols:**
   ```bash
   cp studio-os/AGENTS.md studio-os/experience.md ~/space-studio/
   cp studio-os/ESCALATION.template.md ~/space-studio/ESCALATION.md
   ```
5. **Install the Pocket Studio MCP Bridge:**
   ```bash
   cp -r mcp-bridge ~/space-studio/mcp-bridge
   chmod +x ~/space-studio/mcp-bridge/start-bridge.sh
   cp ~/space-studio/mcp-bridge/runners.example.json ~/space-studio/mcp-bridge/runners.json
   ```
   *(Optional: edit `~/space-studio/mcp-bridge/runners.json` if any binary paths differ on your device.)*
6. **Configure `agy` (optional):**
   - Copy `config/agy-settings.example.json` as a confirmation-first starting template *(customize permissions and trusted workspaces to fit your workflow)*.
   - Copy `config/mcp_config.example.json` to `~/.gemini/config/mcp_config.json`, replace `YOUR_GITHUB_FINE_GRAINED_PAT` with your own fine-grained PAT, and lock permissions:
     ```bash
     chmod 600 ~/.gemini/config/mcp_config.json
     ```

</details>

<details>
<summary><b>🔌 Phase 2 — Connect Pocket Studio MCP to the Gemini App</b></summary>

<br />

Use `start-bridge.sh` to acquire an Android wake-lock, start the local MCP server, open an HTTPS Cloudflare Quick Tunnel, and copy your private connector URL.

### Step 1: Launch the Bridge in Termux
```bash
~/space-studio/mcp-bridge/start-bridge.sh start --copy
```

What this script automates for you:
- Acquires `termux-wake-lock` so Android doesn't pause Termux in the background.
- Generates a private local token (`chmod 600`) on first run.
- Starts the local MCP server inside a detached `tmux` session (`mcp-server`) and checks `/health`.
- Opens an HTTPS Cloudflare Quick Tunnel inside a detached `tmux` session (`mcp-tunnel`).
- Prints (and with `--copy`, copies to your Android clipboard) your private connector URL:
  ```text
  https://<your-tunnel-host>/<YOUR_TOKEN>/mcp
  ```

### Step 2: Add as a Custom Connector in Gemini
1. Open **Gemini** (Web or App) → **Settings → Connected Apps / Connectors** (or **MCP Servers / Custom Connectors**).
2. Select **Add custom MCP server / connector**.
3. Enter your details:
   - **Name:** `Pocket Studio MCP`
   - **Server URL (Easiest for Gemini):** Paste `https://<your-tunnel-host>/<YOUR_TOKEN>/mcp` printed by `start-bridge.sh`.
   - **Authentication:** `None` *(the private token in the URL authenticates each request)*.
   - **Clients Supporting Custom Headers:** Use `https://<your-tunnel-host>/mcp` with header `Authorization: Bearer <YOUR_TOKEN>`.
4. Save and toggle the connector **ON**.

### Step 3: Verify Your Live Connection
In a Gemini chat with **Pocket Studio MCP** enabled, ask:
```text
Run check_studio_env and device_status on Pocket Studio MCP.
```
Gemini will respond with your Termux binaries, free storage, battery %, and RAM usage!

> [!NOTE]
> **About Cloudflare Quick Tunnel URLs:** Quick Tunnels generate a fresh random subdomain whenever `mcp-tunnel` restarts. Use `start-bridge.sh reload-server` after code updates to keep your existing URL unchanged, or swap in a **Cloudflare Named Tunnel** on your own domain for a permanent URL.

</details>

<details>
<summary><b>⚡ Phase 3 — Daily Bridge Commands (Cheat Sheet)</b></summary>

<br />

| Command | Action |
| :--- | :--- |
| `~/space-studio/mcp-bridge/start-bridge.sh` | Start wake-lock, `mcp-server`, and `mcp-tunnel` (safe to re-run; skips already running sessions). |
| `~/space-studio/mcp-bridge/start-bridge.sh status` | Check server health (`v2.1.0`, `18` tools) and tunnel state without exposing your private token. |
| `~/space-studio/mcp-bridge/start-bridge.sh url --copy` | Print and copy the active Gemini Connector URL to your clipboard. |
| `~/space-studio/mcp-bridge/start-bridge.sh reload-server` | Reload **only** `mcp-server` after code edits while keeping your existing `mcp-tunnel` URL intact. |
| `~/space-studio/mcp-bridge/start-bridge.sh restart` | Restart both tmux sessions and issue a fresh tunnel URL. |
| `~/space-studio/mcp-bridge/start-bridge.sh stop` | Stop both tmux sessions and release Android wake-lock. |

</details>

<details>
<summary><b>⚙️ Optional Environment Variables (Custom Paths, Named Tunnels &amp; Overrides)</b></summary>

<br />

Everything works out of the box with sensible Android Termux defaults — set these optional variables only if you want to customize paths, remotes, or bridge behavior:

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `STUDIO_ROOT` | `/sdcard/SpaceStudio` | Root directory for projects, renders, and assets (useful on Linux/macOS or custom storage paths). |
| `STUDIO_REMOTE` | `spacestudio:` / `gdrive:SpaceStudio` | Default `rclone` remote used by `studio-bridge` and `studio-new-project`. |
| `COLAB_SESSION` | `pocket-studio` | Session name used by `bin/Colab`. |
| `PUBLIC_URL` | *(auto-detected)* | Fixed public HTTPS origin when running behind a Cloudflare Named Tunnel or custom domain. |
| `TUNNEL_NAME` | *(unset — Quick Tunnel)* | Cloudflare Named Tunnel name; when set, `start-bridge.sh` launches `cloudflared tunnel run` instead of a Quick Tunnel. |
| `TUNNEL_CONFIG` | `~/.cloudflared/config.yml` | Path to your Cloudflare Named Tunnel config file. |
| `ALLOWED_HOSTS` | *(localhost &amp; Quick Tunnel)* | Comma-separated extra hostnames (supports `*.example.com`) for custom tunnel domains. |
| `DISABLE_SHELL` | *(unset / enabled)* | Set `DISABLE_SHELL=1` to run the bridge in file &amp; media-preview mode without shell execution. |
| `SOUNDBOX_TOKEN` | *(read from local env file)* | Optional env-var token input for `bin/soundbox-live`. |

</details>

<details>
<summary><b>🌐 Permanent Domain Setup (Optional — Cloudflare Named Tunnel)</b></summary>

<br />

By default, `start-bridge.sh` uses a zero-config **Cloudflare Quick Tunnel** (`trycloudflare.com`), which generates a new URL whenever `mcp-tunnel` restarts. If you have your own domain on Cloudflare and want a **permanent URL** that survives restarts without re-pasting into Gemini:

1. **Authenticate and create a Named Tunnel in Termux:**
   ```bash
   cloudflared tunnel login
   cloudflared tunnel create pocket-studio
   cloudflared tunnel route dns pocket-studio mcp.yourdomain.com
   ```
2. **Create `~/.cloudflared/config.yml`:**
   ```yaml
   tunnel: <YOUR_TUNNEL_UUID>
   credentials-file: /data/data/com.termux/files/home/.cloudflared/<YOUR_TUNNEL_UUID>.json

   ingress:
     - hostname: mcp.yourdomain.com
       service: http://127.0.0.1:8765
     - service: http_status:404
   ```
3. **Save your local overrides in `~/.config/pocket-studio/bridge.env` (`chmod 600`):**
   ```bash
   mkdir -p ~/.config/pocket-studio
   cat <<'EOF' > ~/.config/pocket-studio/bridge.env
   PUBLIC_URL="https://mcp.yourdomain.com"
   TUNNEL_NAME="pocket-studio"
   TUNNEL_CONFIG="$HOME/.cloudflared/config.yml"
   EOF
   chmod 600 ~/.config/pocket-studio/bridge.env
   ```
   `start-bridge.sh` automatically sources `bridge.env` on every `start`, `restart`, `reload-server`, `status`, and `url` call—keeping your personal domain out of the Git repo.
4. **Recommended Cloudflare Security Settings (Free Plan):**
   - Keep **Bot Fight Mode OFF** *(it can challenge automated Gemini MCP requests)*.
   - Add one **Rate Limiting rule** under **Security → Security rules → Create rule → Rate limiting rule**:
     - **Field:** `URI Path` | **Operator:** `starts with` | **Value:** `/`
     - **Characteristics:** `IP` | **Rate:** `60` requests per `10 seconds` | **Action:** `Block` for `10 seconds`.

</details>

<details>
<summary><b>🩺 Troubleshooting Pocket Studio MCP</b></summary>

<br />

| Symptom / Error | Likely Cause | Fix |
| :--- | :--- | :--- |
| **Updated connector URL in Gemini Settings, still hits old URL (`URL_ERROR`)** | Gemini caches the connector URL for the lifetime of an existing chat thread. | Save the new URL in Gemini Settings, then start a **brand-new chat** before testing `check_studio_env`. |
| **`CONNECTION_CLOSED` or unreachable server** | Android suspended Termux, or `mcp-server` / `mcp-tunnel` stopped. | Run `~/space-studio/mcp-bridge/start-bridge.sh status` (or `start`). Set Android Battery usage for **Termux** to **Unrestricted** and keep `termux-api` installed for wake-lock. |
| **`curl: (35) SSL/TLS alert handshake failure`** *(custom domain)* | Cloudflare **Universal SSL** stalled in *Pending Validation* while DNS was propagating. | In Cloudflare → **SSL/TLS → Edge Certificates**, tap **Disable Universal SSL**, wait 15 seconds, tap **Enable Universal SSL**, and wait 1–3 minutes for **Active**. |
| **`curl: (6) Could not resolve host` or `REFUSED`** *(custom domain)* | Nameserver delegation is still propagating or cached on public resolvers. | Verify NS propagation at `dnschecker.org`, then flush `NS`, `A`, and `AAAA` at `https://dns.google/cache` and re-test `/health`. |
| **`401 Unauthorized` or `403 Forbidden`** | Wrong token in connector URL, missing `PUBLIC_URL` / `ALLOWED_HOSTS`, or Cloudflare **Bot Fight Mode** blocking Gemini. | Run `start-bridge.sh url --copy` to verify the URL, confirm `PUBLIC_URL` is set in `bridge.env`, and make sure Cloudflare **Bot Fight Mode** is **OFF**. |
| **`Access inside mcp-bridge directory is blocked`** | Intentional self-protection guardrail in `server.mjs` preventing remote edits to `.token` or bridge code. | Edit files inside `~/space-studio/mcp-bridge/` directly in Termux rather than through MCP tools. |

</details>

---

## 🔍 Pocket Studio MCP v2.1 (18 Tools)

Pocket Studio MCP exposes **18 tools** so Gemini can operate your Termux studio smoothly from chat.

<details>
<summary><b>🧰 View All 18 Tools &amp; How <code>preview_media</code> Works</b></summary>

<br />

| Category | Tools | Purpose |
| :--- | :--- | :--- |
| **Filesystem (5)** | `fs_list`, `fs_read`, `fs_write`, `fs_patch`, `fs_manage` | Browse, read, edit, and organize project files inside your workspace roots. |
| **Shell & Runners (6)** | `run_cmd`, `check_studio_env`, `dispatch_task`, `list_tasks`, `check_task`, `kill_task` | Run bash pipelines or launch long background renders (`agy`, `colab`, `kaggle`, `blender`, `hyperframes`, `ffmpeg`) in detached `tmux` jobs. |
| **tmux Control (3)** | `tmux_list`, `tmux_read`, `tmux_send` | Monitor live render panes and interact with running sessions. |
| **Android Device (3)** | `device_status`, `device_notify`, `clipboard_io` | Check phone battery/thermals/RAM/storage, trigger Android notifications/toasts, and sync clipboard. |
| **In-Chat Media Preview (1)** | **`preview_media`** | Inspect generated images, videos, and audio right inside Gemini chat without opening File Manager or Gallery! |

### How `preview_media` Works
Ask Gemini: *"Preview `/sdcard/SpaceStudio/Projects/.../06_Render/master.mp4`"*
- **Images (`.png`, `.jpg`, `.jpeg`, `.webp`):** Downscales via `ffmpeg` (max `1024px` JPEG) into an inline MCP image + `ffprobe` stats + expiring full-res HTTPS viewer link.
- **Videos (`.mp4`, `.mov`, `.webm`, `.mkv`):** Generates a fast **3×3 keyframe contact sheet** (`mode: "auto"` / `"contact_sheet"`) or any exact single frame (`mode: "frame", timestamp_sec: 12`), returns `ffprobe` video/audio stats, and opens a dark mobile-friendly HTML5 `<video controls playsinline>` player with smooth byte-range scrubbing.
- **Audio (`.wav`, `.mp3`, `.m4a`, `.flac`, `.ogg`):** Generates an `ffmpeg` `showwavespic` waveform preview + `ffprobe` specs + HTML5 `<audio>` player link.
- **Expiring Links:** Preview links expire automatically (`ttl_minutes`: default `30`, max `120`) and never include your bridge token or local filesystem paths.

</details>

---

## 📊 Live Task HUD & Auto Chrome Cleanup (`studio-hud`)

Track active Termux background renders in real time without polling chat, and automatically reclaim RAM from orphaned headless Chromium processes when a job finishes:

- **Start the live watcher:** `studio-hud start` (runs in detached `tmux:studio-hud`; test anytime with `studio-hud demo`).
- **Pinned Android Notification (`termux-api`):** Automatically detects any `studio_*` tmux job, parses live `%` progress (`HyperFrames` `@hf-progress` / frame counts, `Blender` Cycles samples, `FFmpeg` encode speed, or custom `PROGRESS: <n>%` markers), displays daily **Task #**, **progress bar**, **battery temperature (`°C`)**, and **available RAM**, plus one-tap **Stop Task** and **Reap Chrome** buttons.
- **Floating Pill Telemetry (Option B):** Atomically writes live status to `${STUDIO_ROOT:-/sdcard/SpaceStudio}/.hud_status.json` and a 1-line compact pill to `.hud_pill.txt` (e.g. `#1 ▓▓▓░░░ 55% 37.5°C`) for **MacroDroid / Tasker** floating overlays or **Termux:Float** (`studio-hud watch`).
- **Auto Zombie Cleanup (`studio-reap-chrome`):** Safely terminates idle headless Chromium processes and deletes stale `puppeteer_dev_chrome_profile-*` folders after a job exits (never interrupts an active `studio_*` or `hyperframes` render).

---

## 🚦 5-Gate Production OS

To keep solo smartphone productions consistent and crash-resistant, Pocket Studio follows a 5-Gate Production OS defined in `studio-os/AGENTS.md` *(fully customizable — adapt or skip gates to fit your own projects)*:

<details>
<summary><b>📋 Expand the 5-Gate Studio Workflow</b></summary>

<br />

1. **Gate 1 — Research & Pre-Production:** Run `studio-new-project <NN_project-slug>` to scaffold `${STUDIO_ROOT:-/sdcard/SpaceStudio}/Projects/<NN_project-slug>/{01_Assets_Materials,02_Scripts_Docs,03_Music_SFX/VO,04_Files,05_Logs,06_Render}` and initialize `STATUS.md`.
2. **Gate 2 — Visual Look-Dev & Stills:** Build scenes in isolated passes, pass `hyperframes lint`, and inspect GPU snapshot stills via `preview_media` before committing to full video renders.
3. **Gate 3 — Picture Lock & Overlays:** Lock silent visual cuts plus verified, crisp 3–4 word burned-in subtitles inside `06_Render/`.
4. **Gate 4 — Sound Design, Score & Mastering:** Resample stems to `48000 Hz` stereo, carve the vocal pocket, preserve intentional moments of true silence, and master with FFmpeg to `-14.0 LUFS` (`TP=-1.5`, `LRA=9`).
5. **Gate 5 — Publish, Backup & Prune:** Back up finished masters using `rclone copy` *(never `rclone sync`)*, prune temporary scratch files to protect phone storage, and close out the episode.

</details>

---

## 🔐 Security & Privacy

> [!IMPORTANT]
> **Standard Best Practices:**
> - **Keep credentials private:** Never commit local secrets, tokens, SSH keys, cloud credentials, or active tunnel URLs (standard secret files are ignored via `.gitignore`).
> - **Prefer header auth where supported:** Use `Authorization: Bearer <YOUR_TOKEN>` in MCP clients that support custom headers (Gemini Custom Connectors can continue using the private connector URL printed by `start-bridge.sh`).
> - **Stop when idle:** Run `start-bridge.sh stop` when you finish a session, and regenerate your local token if a connector URL is ever shared or captured in a screenshot.
> - **Confirmation-first templates:** `config/agy-settings.example.json` starts in confirmation mode (`"ask"`), which you can customize to match your workflow.

---

<div align="center">

### 🌌 Keep Creating — Anywhere, From Any Device

If Pocket Studio sparked an idea or helped you build from your phone:

[![Subscribe on YouTube](https://img.shields.io/badge/Subscribe_on_YouTube-@spacetime.frames-ff0033?style=for-the-badge&logo=youtube&logoColor=white)](https://youtube.com/@spacetime.frames?si=96DSNClkDrQWrNvc)
[![Star This Repo](https://img.shields.io/badge/Star_%E2%AD%90_This_Repo-pocket--studio-f59e0b?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mehhhtaabhi-dotcom/pocket-studio)

<sub>Built on Android Termux with passion, curiosity, and a lot of late-night FFmpeg commands.</sub>

</div>
