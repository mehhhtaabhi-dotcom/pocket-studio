import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { safePath, audit, execAsync, textResult } from "../lib/guard.mjs";
import { registerMedia, guessKind, guessMime } from "../lib/mediaStore.mjs";

const TMP_DIR = process.env.TMPDIR || os.tmpdir() || "/data/data/com.termux/files/usr/tmp";

function parseFps(rateStr) {
  if (!rateStr || rateStr === "0/0") return null;
  const [n, d] = String(rateStr).split("/").map(Number);
  if (!d) return Number.isFinite(n) ? Number(n.toFixed(3)) : null;
  return Number((n / d).toFixed(3));
}

async function probeMedia(filePath) {
  const res = await execAsync(
    "ffprobe",
    ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", filePath],
    { timeout: 15000 }
  );
  if (!res.ok || !res.stdout) return null;
  try {
    const data = JSON.parse(res.stdout);
    const v = (data.streams || []).find((s) => s.codec_type === "video");
    const a = (data.streams || []).find((s) => s.codec_type === "audio");
    const fmt = data.format || {};
    return {
      duration_sec: fmt.duration ? Number(Number(fmt.duration).toFixed(3)) : null,
      bitrate_kbps: fmt.bit_rate ? Math.round(Number(fmt.bit_rate) / 1000) : null,
      video: v
        ? {
            codec: v.codec_name,
            width: v.width,
            height: v.height,
            fps: parseFps(v.avg_frame_rate || v.r_frame_rate),
            pix_fmt: v.pix_fmt
          }
        : null,
      audio: a
        ? {
            codec: a.codec_name,
            sample_rate_hz: a.sample_rate ? Number(a.sample_rate) : null,
            channels: a.channels || null,
            bitrate_kbps: a.bit_rate
              ? Math.round(Number(a.bit_rate) / 1000)
              : fmt.bit_rate
                ? Math.round(Number(fmt.bit_rate) / 1000)
                : null
          }
        : null
    };
  } catch {
    return null;
  }
}

async function generatePreviewJpeg({ filePath, kind, mode, timestampSec, maxWidth, probe }) {
  const outPath = path.join(TMP_DIR, `pocket_preview_${crypto.randomBytes(8).toString("hex")}.jpg`);
  try {
    let args = null;
    if (kind === "image") {
      args = [
        "-y", "-v", "error", "-i", filePath,
        "-frames:v", "1",
        "-vf", `scale=w='min(${maxWidth},iw)':h='min(${maxWidth},ih)':force_original_aspect_ratio=decrease`,
        "-q:v", "4",
        outPath
      ];
    } else if (kind === "video") {
      const dur = probe?.duration_sec || 0;
      if (mode === "frame" || dur <= 0.6) {
        const ts = Number.isFinite(timestampSec)
          ? Math.max(0, Math.min(dur > 0 ? Math.max(0, dur - 0.05) : timestampSec, timestampSec))
          : (dur > 0 ? Number((dur * 0.5).toFixed(2)) : 0);
        args = [
          "-y", "-v", "error", "-ss", String(ts), "-i", filePath,
          "-frames:v", "1",
          "-vf", `scale='min(${maxWidth},iw)':-2`,
          "-q:v", "4",
          outPath
        ];
      } else {
        // Fast 3x3 keyframe-seek contact sheet (avoids decoding full video on mobile CPU)
        const count = 9;
        const vw = probe?.video?.width || 1080;
        const vh = probe?.video?.height || 1080;
        const isPortrait = vh > vw;
        const tileFilter = isPortrait
          ? `scale=-2:${Math.min(360, Math.round(maxWidth / 2.6))}`
          : `scale=${Math.min(360, Math.round(maxWidth / 3))}:-2`;

        args = ["-y", "-v", "error"];
        const filterParts = [];
        const concatInputs = [];
        for (let i = 0; i < count; i++) {
          const frac = 0.05 + (0.9 * i) / (count - 1);
          const ts = Math.max(0, Number((dur * frac).toFixed(2)));
          args.push("-ss", String(ts), "-t", "0.5", "-i", filePath);
          filterParts.push(`[${i}:v]trim=end_frame=1,setpts=PTS-STARTPTS,${tileFilter},setsar=1[v${i}]`);
          concatInputs.push(`[v${i}]`);
        }
        filterParts.push(
          `${concatInputs.join("")}concat=n=${count}:v=1:a=0,tile=3x3:padding=6:margin=6:color=0x0b0f17[out]`
        );
        args.push(
          "-filter_complex", filterParts.join(";"),
          "-map", "[out]",
          "-frames:v", "1",
          "-q:v", "4",
          outPath
        );
      }
    } else if (kind === "audio") {
      args = [
        "-y", "-v", "error", "-i", filePath,
        "-filter_complex", `showwavespic=s=${Math.min(1024, maxWidth)}x260:colors=0x38bdf8|0x818cf8`,
        "-frames:v", "1",
        "-q:v", "4",
        outPath
      ];
    }

    if (!args) return null;
    const res = await execAsync("ffmpeg", args, { timeout: 45000 });
    if (!res.ok || !fs.existsSync(outPath)) {
      return { error: res.stderr || "ffmpeg preview failed" };
    }
    const buf = fs.readFileSync(outPath);
    return {
      mimeType: "image/jpeg",
      bytes: buf.length,
      base64: buf.toString("base64")
    };
  } finally {
    try { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); } catch {}
  }
}

export const mediaTools = [
  {
    name: "preview_media",
    description:
      "Preview an image, video, or audio file directly in chat. Returns ffprobe metadata, an inline MCP image (scaled image, 3x3 video contact sheet, single video frame, or audio waveform), and an expiring HTTPS HTML5 player + streaming URL.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", description: "File path inside Termux (~) or /sdcard" },
        mode: {
          type: "string",
          enum: ["auto", "contact_sheet", "frame", "link_only"],
          description: "Preview mode: auto (default), contact_sheet (3x3 video grid), frame (single video frame), or link_only"
        },
        timestamp_sec: {
          type: "number",
          description: "Timestamp in seconds when mode is 'frame' (default: video midpoint)"
        },
        max_width: {
          type: "integer",
          description: "Max preview image width in px (320-1600, default 1024)"
        },
        ttl_minutes: {
          type: "number",
          description: "Preview link lifetime in minutes (1-120, default 30)"
        }
      },
      required: ["path"]
    },
    handler: async (
      { path: inputPath, mode = "auto", timestamp_sec, max_width = 1024, ttl_minutes, ttl_sec },
      ctx = {}
    ) => {
      const target = safePath(inputPath);
      const st = fs.statSync(target);
      if (!st.isFile()) return textResult({ error: `Not a regular file: ${target}` }, true);

      const kind = guessKind(target);
      const mime = guessMime(target);
      const clampedW = Math.max(320, Math.min(1600, Number(max_width) || 1024));
      const resolvedTtlSec =
        ttl_minutes !== undefined && ttl_minutes !== null
          ? Math.round(Number(ttl_minutes) * 60)
          : ttl_sec !== undefined && ttl_sec !== null
            ? Math.round(Number(ttl_sec))
            : 1800;
      const probe = kind !== "other" ? await probeMedia(target) : null;
      const entry = registerMedia(target, { kind, mime, ttlSec: resolvedTtlSec });

      const origin = ctx.origin || "";
      const viewUrl = origin ? `${origin}/view/${entry.id}` : `/view/${entry.id}`;
      const streamUrl = origin ? `${origin}/stream/${entry.id}` : `/stream/${entry.id}`;
      const downloadUrl = `${streamUrl}?download=1`;

      let preview = null;
      let previewError = null;
      if (mode !== "link_only" && (kind === "image" || kind === "video" || kind === "audio")) {
        const res = await generatePreviewJpeg({
          filePath: target,
          kind,
          mode,
          timestampSec: timestamp_sec,
          maxWidth: clampedW,
          probe
        });
        if (res?.base64) preview = res;
        else if (res?.error) previewError = res.error;
      }

      audit("preview_media", { target, kind, mode, id: entry.id, bytes: st.size, inline_bytes: preview?.bytes || 0 });

      const summary = {
        ok: true,
        name: entry.name,
        path: target,
        kind,
        mime,
        size_bytes: st.size,
        preview_mode: mode,
        inline_preview: preview
          ? { included: true, mime_type: preview.mimeType, bytes: preview.bytes }
          : { included: false, reason: previewError || (mode === "link_only" ? "link_only requested" : "unsupported kind") },
        links: {
          player_url: viewUrl,
          stream_url: streamUrl,
          download_url: downloadUrl,
          ttl_minutes: Math.round((entry.expiresAt - entry.createdAt) / 60000),
          expires_at: new Date(entry.expiresAt).toISOString()
        },
        probe
      };

      const content = [{ type: "text", text: JSON.stringify(summary, null, 2) }];
      if (preview?.base64) {
        content.push({ type: "image", data: preview.base64, mimeType: preview.mimeType });
      }
      return { content, isError: false };
    }
  }
];
