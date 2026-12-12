# Pocket Studio — Workspace Agent Rules (`~/space-studio/AGENTS.md`)

## 1. Mandatory Pre-Flight Protocol & Flexible Leverage (Run Before Every Task)
1. **Read `~/space-studio/experience.md` FIRST** before writing any Three.js/GLSL shader, HyperFrames composition, Blender script, Soundbox/Earshot audio pass, or FFmpeg command.
2. **Search → Reuse → Compose (Avoid Re-Inventing Boilerplate):**
   - **Reuse `vfx-kit/` first:** Read `vfx-kit/README.md` and import verified bundles (`three` r187, `postprocessing`, `quarks`, `godrays`, `lensflare`, `gltf-loader`, `rapier`, `atmosphere`, `bvh`, `csg`, `troika-text`, optional `fire-pro`) and `presets/` (`hf-vfx-bridge.mjs`, `turnip-bootstrap.mjs`, `astro-physics.mjs`, `rapier-deterministic.mjs`) instead of re-coding boilerplate.
   - **Query `threejsresources` MCP second:** Before writing custom physics, atmosphere, cloud, water, or GLSL shaders from scratch, call `threejs_search_tools` / `threejs_get_code_snippet` (and `threejs_convert_glsl_to_tsl` for WebGPU/TSL) to pull version-verified solutions.
   - **Be flexible on approach, strict only on safety locks:** Keep only the hardware/data survival rules below fixed; adapt scene architecture, tools, and renderer choice (Three.js vs. Blender Cycles on Cloud GPU) to whatever reaches the target look fastest.
2. **Core Termux & Turnip Locks:**
   - Never hardcode `/tmp` on Android Termux — always use `${TMPDIR:-$HOME}`.
   - Keep code, `node_modules`, and active render workspaces in Termux home (`~/space-studio/`), never run `npm install` on `/sdcard/`.
   - WebGL/Turnip: `preserveDrawingBuffer: true`, `antialias: false`, `multisampling: 0`, `clamp(dot(N, V), 0.0, 1.0)` before every `pow(...)`.
   - Audio: Resample all 44.1 kHz stems to `48000 Hz` stereo; carve vocal pocket (1 kHz / 2.2 kHz); split streams around true silence (never chain `afade=out` then `afade=in` on one stream); master via two-pass linear `loudnorm` (`I=-14.0:TP=-1.5:LRA=9`).
   - Wrap long renders in `termux-wake-lock` / `termux-wake-unlock` and run `--workers 1`.
   - Never run regex `rg` across minified `./vendor/*.mjs` bundles.

## 2. Standard Project Scaffolding (`$STUDIO_ROOT/Projects/`)
- **Rule:** Every episode is 100% self-contained inside `${STUDIO_ROOT:-/sdcard/SpaceStudio}/Projects/<NN_project-slug>/`. **Never** create or dump files into an external `renders/` folder.
- **Create a new project folder** using `~/bin/studio-new-project <NN_project-slug>` (or `mkdir -p`):
  ```bash
  mkdir -p "${STUDIO_ROOT:-/sdcard/SpaceStudio}/Projects/<NN_project-slug>"/{01_Assets_Materials,02_Scripts_Docs,03_Music_SFX/VO,04_Files,05_Logs,06_Render}
  ```
- **Folder Contract:**
  - `01_Assets_Materials/` — textures, HDRIs, reference stills, LUTs, 3D assets.
  - `02_Scripts_Docs/` — verified script, beat sheet, `STATUS.md`, Gate checklists.
  - `03_Music_SFX/` — score stems, SFX layers, mix scripts, and `VO/*_vo_clean.wav`.
  - `04_Files/` — subtitles (`.srt`/`.ass`), metadata, thumbnail plates, helper scripts.
  - `05_Logs/` — render logs, FFmpeg loudness logs, `hyperframes lint` output.
  - `06_Render/` — draft cuts (`*_draft_v1_vo.mp4`), picture locks (`*_picture_lock_silent.mp4`), and final masters (`*_final_master_subtitled.mp4`).
- **Cloud Backup Rule:** Always use `rclone copy` (never `rclone sync`) to your configured cloud remote (`${STUDIO_REMOTE:-gdrive:SpaceStudio}`) once a project reaches Gate 5, then prune local Termux build folders and scratch stems while keeping `Projects/` clean.

## 3. Gate 1–5 Production Lifecycle & Scaffolding Triggers
Every episode executes inside an isolated Studio OS tracker tab, a dedicated Gemini Notebook, and one focused chat across five customizable gates (**HARD RULE: Sound design, SFX, and music ALWAYS come in Gate 4 — strictly AFTER Gate 2 stills analysis and Gate 3 1st cut draft video + VO attached review**):
1. **Gate 1 — Research, Script & VO Lock (Scaffold Trigger):**
   - Run `~/bin/studio-new-project <NN_project-slug>` to create the 6-folder tree and seed `02_Scripts_Docs/STATUS.md`.
   - Ground technical/scientific claims against the episode's **Gemini Notebook** (NotebookLM) and verify episode context in your Studio OS tracker.
   - Save the locked script, beat sheet, and visual cue map inside `02_Scripts_Docs/`, and lock the clean `48000 Hz` voiceover (`03_Music_SFX/VO/*_vo_clean.wav`) + exact scene timecode map before writing scene code.
2. **Gate 2 — Visual Look-Dev & Stills Analysis:**
   - Build procedural scenes in `~/space-studio/<ep-scene>/` using `experience.md` isolation passes; run `hyperframes lint` (0 errors); render and inspect approved `--browser-gpu` snapshot stills before committing to full video renders.
3. **Gate 3 — 1st Cut Draft Video + VO Attached & Picture Lock:**
   - Render the **1st cut draft video with the locked VO attached** (`*_draft_v1_vo.mp4`) into `06_Render/` and review pacing, camera movement, framing, and VO sync.
   - Refine and export the locked picture cut (`*_picture_lock_silent.mp4`) plus verify callouts and 3–4 word subtitles in `04_Files/`.
4. **Gate 4 — Sound Design, SFX, Music & Mastering (Strictly After Gate 2 Stills + Gate 3 1st Cut Draft Video + VO Attached):**
   - **Prerequisite:** Only start sound design, SFX, and music AFTER analyzing Gate 2 stills AND reviewing the Gate 3 1st cut draft video with VO attached.
   - Spot SFX/music to actual picture cuts, resample all audio to `48000 Hz` stereo, carve vocal pocket (300 Hz–3 kHz), split streams around true silences, master via two-pass linear `-14.0 LUFS` (`-1.5 dBFS` TP), and export `*_final_master_subtitled.mp4` into `06_Render/`.
5. **Gate 5 (Final Gate) — Publish, Backup & Chat Close:**
   - Confirm publish + Studio OS & Calendar update, run `rclone copy` (never `rclone sync`) to `${STUDIO_REMOTE:-gdrive:SpaceStudio}/projects/<NN_project-slug>/`, prune temporary Termux build directories and raw scratch stems, mark `02_Scripts_Docs/STATUS.md` complete, and close out the episode chat.

## 4. Self-Healing Auto-Recovery Loop
When any build, shader compile, CLI tool, render, or FFmpeg command fails:
1. Capture exact stderr and failing command.
2. Check `~/space-studio/experience.md` for a known root cause and fix.
3. Apply the fix automatically and re-verify (max 2 self-heal retries per distinct error).
4. Whenever a **new** root cause + verified fix is discovered, append a concise entry to `~/space-studio/experience.md` so the error never repeats in future episodes.

## 5. Human-in-the-Loop Blocker Escalation Protocol
If a blocker cannot be resolved automatically after 2 targeted attempts — or requires human action (OAuth login, 2FA, API quota/account switch, missing external asset, or creative/visual sign-off):
1. Ensure `~/space-studio/ESCALATION.md` exists (recreate it if missing) and append a structured incident entry with:
   - `Incident ID` (`INC-YYYYMMDD-NN`), `Date/Time`, `Episode`, `Blocker Summary`, `Root Cause / Last Error`, `Action Needed From User / Gemini`, `Status: OPEN`.
2. Fire an immediate Android notification:
   ```bash
   termux-notification --id agy-escalation --priority high \
     --title "Agy Escalation: <Incident ID>" \
     --content "<Episode>: <Short Blocker Summary> (Check ESCALATION.md / Studio OS)"
   ```
3. Stop looping cleanly and print a concise summary instructing the user to review `~/space-studio/ESCALATION.md` or sync with Gemini (via Studio OS / Pocket Studio MCP) so the task can resume from the exact checkpoint.
