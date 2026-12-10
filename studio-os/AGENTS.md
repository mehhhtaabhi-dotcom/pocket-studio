# Space Studio — Workspace Agent Rules (`~/space-studio/AGENTS.md`)

## 1. Mandatory Pre-Flight Protocol (Run Before Every Task)
1. **Read `~/space-studio/experience.md` FIRST** before writing any Three.js/GLSL shader, HyperFrames composition, Blender script, Soundbox/Earshot audio pass, or FFmpeg command.
2. **Core Termux & Turnip Locks:**
   - Never hardcode `/tmp` on Android Termux — always use `${TMPDIR:-$HOME}`.
   - Keep code, `node_modules`, and active render workspaces in Termux home (`~/space-studio/`), never run `npm install` on `/sdcard/`.
   - WebGL/Turnip: `preserveDrawingBuffer: true`, `antialias: false`, `multisampling: 0`, `clamp(dot(N, V), 0.0, 1.0)` before every `pow(...)`.
   - Audio: Resample all 44.1 kHz stems to `48000 Hz` stereo; carve vocal pocket (1 kHz / 2.2 kHz); split streams around true silence (never chain `afade=out` then `afade=in` on one stream); master via two-pass linear `loudnorm` (`I=-14.0:TP=-1.5:LRA=9`).
   - Wrap long renders in `termux-wake-lock` / `termux-wake-unlock` and run `--workers 1`.
   - Never run regex `rg` across minified `./vendor/*.mjs` bundles.

## 2. Standard Project Scaffolding (`/sdcard/SpaceStudio/Projects/`)
- **Rule:** Every episode is 100% self-contained inside `/sdcard/SpaceStudio/Projects/<NN_project-slug>/`. **Never** create or dump files into an external `/sdcard/SpaceStudio/renders/` folder.
- **Create a new project folder** using `~/bin/studio-new-project <NN_project-slug>` (or `mkdir -p`):
  ```bash
  mkdir -p /sdcard/SpaceStudio/Projects/<NN_project-slug>/{01_Assets_Materials,02_Scripts_Docs,03_Music_SFX/VO,04_Files,05_Logs,06_Render}
  ```
- **Folder Contract:**
  - `01_Assets_Materials/` — textures, HDRIs, reference stills, LUTs, 3D assets.
  - `02_Scripts_Docs/` — verified script, beat sheet, `STATUS.md`, Gate checklists.
  - `03_Music_SFX/` — score stems, SFX layers, mix scripts, and `VO/vo_final.wav`.
  - `04_Files/` — subtitles (`.srt`/`.ass`), metadata, thumbnail plates, helper scripts.
  - `05_Logs/` — render logs, FFmpeg loudness logs, `hyperframes lint` output.
  - `06_Render/` — picture locks (`*_picture_lock_silent.mp4`) and final masters (`*_final_master_subtitled.mp4`).
- **Cloud Backup Rule:** Always use `rclone copy` (never `rclone sync`) to Google Drive (`gdrive3:SpaceStudio`) once a project reaches Gate 5, then prune local Termux build folders and scratch stems while keeping `/sdcard/SpaceStudio/Projects/` clean.

## 3. Gate 1–5 Production Lifecycle & Scaffolding Triggers
Every reel executes inside a single isolated Studio OS tab, a dedicated Gemini Notebook, and one fresh chat across five mandatory gates:
1. **Gate 1 — Research & Pre-Production (Scaffold Trigger):**
   - Run `~/bin/studio-new-project <NN_project-slug> "<Episode Title>"` to create the 6-folder tree and seed `02_Scripts_Docs/STATUS.md`.
   - Ground all astrophysical claims against the episode's **Gemini Notebook** (NotebookLM) and verify episode context from the solo tab in `Spacetime Frames — Studio OS`.
   - Save the locked script, beat sheet, and visual cue map inside `02_Scripts_Docs/` before writing scene code.
2. **Gate 2 — Visual Look-Dev & Stills:**
   - Build procedural scenes in `~/space-studio/<ep-scene>/` using `experience.md` isolation passes; run `hyperframes lint` (0 errors) and approve snapshot stills before full video renders.
3. **Gate 3 — Picture Lock & Overlays:**
   - Export silent picture lock (`*_picture_lock_silent.mp4`) and annotated cut into `06_Render/`; verify callouts and 3–4 word subtitles in `04_Files/`.
4. **Gate 4 — Sound Design, Score & Mastering:**
   - Place `48000 Hz` mono VO in `03_Music_SFX/VO/vo_final.wav`, mix SFX/score stems with vocal-pocket EQ, master via two-pass linear `-14.0 LUFS` (`-1.5 dBFS` TP), and export `*_final_master_subtitled.mp4` into `06_Render/`.
5. **Gate 5 (Final Gate) — Publish, Backup & Chat Close:**
   - Confirm YouTube publish + `Spacetime Frames — Studio OS` & Google Calendar update, run `rclone copy` (never `rclone sync`) to `gdrive3:SpaceStudio/projects/<NN_project-slug>/`, prune temporary Termux build directories and raw scratch stems, mark `02_Scripts_Docs/STATUS.md` complete, and close/delete the episode chat.

## 4. Self-Healing Auto-Recovery Loop
When any build, shader compile, CLI tool, render, or FFmpeg command fails:
1. Capture exact stderr and failing command.
2. Check `~/space-studio/experience.md` for a known root cause and fix.
3. Apply the fix automatically and re-verify (max 2 self-heal retries per distinct error).
4. Whenever a **new** root cause + verified fix is discovered, append a concise entry to `~/space-studio/experience.md` so the error never repeats in future reels.

## 5. Human-in-the-Loop Blocker Escalation Protocol
If a blocker cannot be resolved automatically after 2 targeted attempts — or requires human action (OAuth login, 2FA, API quota/account switch, missing external asset, or creative/visual sign-off):
1. Append a structured incident entry to `~/space-studio/ESCALATION.md` with:
   - `Incident ID` (`INC-YYYYMMDD-NN`), `Date/Time`, `Episode`, `Blocker Summary`, `Root Cause / Last Error`, `Action Needed From User / Gemini`, `Status: OPEN`.
2. Fire an immediate Android notification:
   ```bash
   termux-notification --id agy-escalation --priority high \
     --title "Agy Escalation: <Incident ID>" \
     --content "<Episode>: <Short Blocker Summary> (Check ESCALATION.md / Studio OS)"
   ```
3. Stop looping cleanly and print a concise summary instructing the user to review `~/space-studio/ESCALATION.md` or sync with Gemini (`Spacetime Frames — Studio OS` -> `02_Termux_Agy_Errors` / Pocket Studio MCP) so the task can resume from the exact checkpoint.

## 5. Production Gate Protocol (Gate 1 -> Gate 5)
- **Gate 1 (Research & Pre-Production):** Run `studio-new-project <NN_project-slug>` first. Keep all episode assets strictly inside `/sdcard/SpaceStudio/Projects/<NN_project-slug>/` and active build code in `~/space-studio/<work-dir>/`. Save verified Gemini Notebook facts, script, and beat sheet to `02_Scripts_Docs/`.
- **Gate 2 (Visual Look-Dev & Stills):** Build in `experience.md` isolation passes, run `hyperframes lint` (0 errors), and inspect approved `--browser-gpu` snapshot stills before committing to full MP4 renders.
- **Gate 3 (Picture Lock & Overlays):** Export clean and annotated silent picture locks to `06_Render/` and verify burned 3–4 word subtitle alignment.
- **Gate 4 (Sound Design, Score & Mastering):** Resample all audio to `48000 Hz` stereo, carve vocal pocket, split streams around true silence, master via two-pass linear `loudnorm` (`I=-14.0:TP=-1.5:LRA=9`), and output final master to `06_Render/`.
- **Gate 5 (Final Gate — Publish, Backup & Prune):** After upload confirmation, back up via `rclone copy` (never `rclone sync`) to `gdrive3:SpaceStudio`, mark checkboxes in `02_Scripts_Docs/STATUS.md`, and prune local Termux build folders and scratch stems.
- **Escalation File Guard:** If `~/space-studio/ESCALATION.md` is missing before logging an incident under Section 4, recreate it first, then append the incident and fire `termux-notification`.
