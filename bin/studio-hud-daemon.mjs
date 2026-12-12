#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';

const HOME = os.homedir();
const BRIDGE_DIR = process.env.POCKET_STUDIO_BRIDGE_DIR || path.join(HOME, 'space-studio', 'mcp-bridge');
const LOG_DIR = path.join(BRIDGE_DIR, 'logs');
const CACHE_DIR = path.join(HOME, '.cache', 'studio-hud');
const STATE_FILE = path.join(CACHE_DIR, 'state.json');
const DEMO_FILE = path.join(CACHE_DIR, 'demo.json');
const STUDIO_ROOT = process.env.STUDIO_ROOT || '/sdcard/SpaceStudio';
const JSON_OUT = path.join(STUDIO_ROOT, '.hud_status.json');
const PILL_OUT = path.join(STUDIO_ROOT, '.hud_pill.txt');
const REAP_BIN = path.join(HOME, 'bin', 'studio-reap-chrome');
const HUD_CLI = path.join(HOME, 'bin', 'studio-hud');

const NOTIF_ID = 'studio_hud';
const DONE_ID = 'studio_hud_done';

fs.mkdirSync(CACHE_DIR, { recursive: true });
try { fs.mkdirSync(STUDIO_ROOT, { recursive: true }); } catch {}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadState() {
  try {
    const s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    if (s.date === todayStr() && typeof s.task_counter === 'number') return s;
  } catch {}
  return { date: todayStr(), task_counter: 0, jobs: {} };
}

function saveState(state) {
  try {
    const tmp = `${STATE_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
    fs.renameSync(tmp, STATE_FILE);
  } catch {}
}

function writeAtomic(filePath, content) {
  try {
    const tmp = `${filePath}.tmp`;
    fs.writeFileSync(tmp, content, 'utf8');
    fs.renameSync(tmp, filePath);
  } catch {
    try { fs.writeFileSync(filePath, content, 'utf8'); } catch {}
  }
}

function readRamAvailGb() {
  try {
    const txt = fs.readFileSync('/proc/meminfo', 'utf8');
    const m = txt.match(/^MemAvailable:\s+(\d+)\s+kB/m);
    if (m) return Number((Number(m[1]) / 1048576).toFixed(1));
  } catch {}
  return 0;
}

let lastBattTs = 0;
let cachedBatt = { temp_c: 0, battery_pct: 0, plugged: 'UNKNOWN' };

function readBatteryCached(force = false) {
  const now = Date.now();
  if (!force && now - lastBattTs < 8000) return cachedBatt;
  lastBattTs = now;
  try {
    const out = execFileSync('termux-battery-status', [], {
      encoding: 'utf8',
      timeout: 3500,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const j = JSON.parse(out);
    cachedBatt = {
      temp_c: typeof j.temperature === 'number' ? Number(j.temperature.toFixed(1)) : cachedBatt.temp_c,
      battery_pct: typeof j.percentage === 'number' ? j.percentage : cachedBatt.battery_pct,
      plugged: j.plugged || cachedBatt.plugged,
    };
  } catch {}
  return cachedBatt;
}

function listStudioSessions() {
  try {
    const out = execFileSync('tmux', ['list-sessions', '-F', '#{session_name}\t#{session_created}'], {
      encoding: 'utf8',
      timeout: 2500,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return out
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const [name, created] = l.split('\t');
        return { name, created: Number(created) || Math.floor(Date.now() / 1000) };
      })
      .filter((s) => s.name.startsWith('studio_'))
      .sort((a, b) => a.created - b.created);
  } catch {
    return [];
  }
}

function readTail(filePath, maxBytes = 20000) {
  try {
    const stat = fs.statSync(filePath);
    const start = Math.max(0, stat.size - maxBytes);
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(stat.size - start);
    fs.readSync(fd, buf, 0, buf.length, start);
    fs.closeSync(fd);
    return buf.toString('utf8');
  } catch {
    return '';
  }
}

function readHead(filePath, maxBytes = 2048) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(maxBytes);
    const n = fs.readSync(fd, buf, 0, maxBytes, 0);
    fs.closeSync(fd);
    return buf.subarray(0, n).toString('utf8');
  } catch {
    return '';
  }
}

function inferLabel(jobId, headText, tailText) {
  const combined = `${headText}\n${tailText}`;
  const explicit = combined.match(/HUD_LABEL:\s*([^\n\r]{2,28})/);
  if (explicit) return explicit[1].trim();
  if (/hyperframes|@hf-progress|Streaming frame/i.test(combined)) return 'HyperFrames Render';
  if (/blender|Cycles|Fra:\d+/i.test(combined)) return 'Blender Render';
  if (/remotion/i.test(combined)) return 'Remotion Render';
  if (/ffmpeg/i.test(combined)) return 'FFmpeg Encode';
  if (/agy|Antigravity/i.test(combined)) return 'Agent Build';
  return jobId.replace(/^studio_/, '').slice(0, 12);
}

function parseProgress(tailText, tick) {
  let percent = null;
  let detail = '';
  let stage = 'running';
  let determinate = false;

  // 1. HyperFrames structured @hf-progress
  const hfMatches = [...tailText.matchAll(/@hf-progress\s+(\{[^\n]+\})/g)];
  if (hfMatches.length > 0) {
    try {
      const last = JSON.parse(hfMatches[hfMatches.length - 1][1]);
      if (typeof last.done === 'number' && typeof last.total === 'number' && last.total > 0) {
        percent = Math.max(0, Math.min(100, Math.round((last.done / last.total) * 100)));
        detail = `${last.done}/${last.total}f`;
        stage = last.code || 'capture';
        determinate = true;
      } else if (typeof last.pct === 'number') {
        percent = Math.max(0, Math.min(100, Math.round(last.pct)));
        detail = last.code || 'working';
        stage = last.code || 'working';
        determinate = true;
      }
    } catch {}
  }

  // 2. Fallback: HyperFrames "Streaming frame X/Y"
  if (!determinate) {
    const sfMatches = [...tailText.matchAll(/Streaming frame\s+(\d+)\/(\d+)/g)];
    if (sfMatches.length > 0) {
      const m = sfMatches[sfMatches.length - 1];
      const done = Number(m[1]);
      const total = Number(m[2]);
      if (total > 0) {
        percent = Math.max(0, Math.min(100, Math.round((done / total) * 100)));
        detail = `${done}/${total}f`;
        stage = 'capture';
        determinate = true;
      }
    }
  }

  // 3. Blender Cycles progress: Fra:X ... Sample Y/Z
  if (!determinate) {
    const blMatches = [...tailText.matchAll(/Fra:(\d+).*?Sample\s+(\d+)\/(\d+)/g)];
    if (blMatches.length > 0) {
      const m = blMatches[blMatches.length - 1];
      const fra = m[1];
      const sDone = Number(m[2]);
      const sTot = Number(m[3]);
      if (sTot > 0) {
        percent = Math.max(0, Math.min(100, Math.round((sDone / sTot) * 100)));
        detail = `F${fra} ${sDone}/${sTot}spp`;
        stage = 'cycles';
        determinate = true;
      }
    }
  }

  // 4. Explicit custom progress marker: "PROGRESS: 45% (detail)"
  if (!determinate) {
    const pMatches = [...tailText.matchAll(/PROGRESS:\s*(\d{1,3})%(?:\s*\(([^)]+)\))?/g)];
    if (pMatches.length > 0) {
      const m = pMatches[pMatches.length - 1];
      percent = Math.max(0, Math.min(100, Number(m[1])));
      detail = m[2] || 'working';
      stage = 'progress';
      determinate = true;
    }
  }

  // 5. Phase / FFmpeg fallback (indeterminate activity bar)
  if (!determinate) {
    const phaseMatches = [...tailText.matchAll(/PHASE\s+(\d+)[^\n:]*:?\s*([^\n]{0,24})/gi)];
    const ffMatches = [...tailText.matchAll(/time=(\d{2}:\d{2}:\d{2})\.\d+.*?speed=\s*([\d.]+x)/g)];
    if (ffMatches.length > 0) {
      const m = ffMatches[ffMatches.length - 1];
      detail = `${m[1]} @${m[2]}`;
      stage = 'ffmpeg';
    } else if (phaseMatches.length > 0) {
      const m = phaseMatches[phaseMatches.length - 1];
      detail = `Phase ${m[1]}`;
      stage = `phase_${m[1]}`;
    } else {
      detail = 'running';
      stage = 'running';
    }
  }

  const bar = renderBar(percent, determinate, tick);
  return { percent: determinate ? percent : -1, determinate, bar, detail, stage };
}

function renderBar(percent, determinate, tick, width = 10) {
  if (determinate && typeof percent === 'number' && percent >= 0) {
    const filled = Math.max(0, Math.min(width, Math.round((percent / 100) * width)));
    return '▓'.repeat(filled) + '░'.repeat(width - filled);
  }
  const pos = tick % (width - 2);
  let out = '';
  for (let i = 0; i < width; i++) {
    out += i >= pos && i < pos + 3 ? '▓' : '░';
  }
  return out;
}

function formatElapsed(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function postOngoingNotification(payload) {
  const pctStr = payload.determinate ? `${payload.percent}%` : payload.elapsed_str;
  const title = `[Task #${payload.task_num}] ${payload.label} • ${payload.temp_c}°C`;
  const detailPart = payload.detail ? ` (${payload.detail})` : '';
  const content = `${payload.bar} ${pctStr}${detailPart} • ${payload.ram_avail_gb}G free`;

  const args = [
    '--id', NOTIF_ID,
    '--ongoing',
    '--alert-once',
    '--priority', 'low',
    '--icon', 'build',
    '--title', title,
    '--content', content,
    '--button1', 'Stop Task',
    '--button1-action', `${HUD_CLI} stop-current`,
    '--button2', 'Reap Chrome',
    '--button2-action', REAP_BIN,
  ];
  spawnSync('termux-notification', args, { timeout: 4000, stdio: 'ignore' });
}

function removeOngoingNotification() {
  spawnSync('termux-notification-remove', [NOTIF_ID], { timeout: 3000, stdio: 'ignore' });
}

function postDoneNotification(payload, exitCode, reapSummary) {
  const ok = exitCode === 0 || exitCode === null;
  const icon = ok ? 'check_circle' : 'error';
  const statusWord = ok ? 'Done' : `Failed (exit ${exitCode})`;
  const title = `[Task #${payload.task_num}] ${payload.label} — ${statusWord}`;
  const content = `${payload.elapsed_str} • ${payload.temp_c}°C • ${payload.ram_avail_gb}G free${reapSummary ? ` • ${reapSummary}` : ''}`;

  spawnSync('termux-notification', [
    '--id', DONE_ID,
    '--priority', 'high',
    '--sound',
    '--vibrate', '220,100,220',
    '--icon', icon,
    '--title', title,
    '--content', content,
  ], { timeout: 4000, stdio: 'ignore' });
}

function runChromeReap() {
  try {
    const out = execFileSync(REAP_BIN, [], {
      encoding: 'utf8',
      timeout: 10000,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    const m = out.match(/pids=(\d+)\s+profiles=(\d+)\s+freed_mb=(\d+)/);
    if (m && (Number(m[1]) > 0 || Number(m[2]) > 0)) {
      return `reaped ${m[1]} Chrome (+${m[3]}MB)`;
    }
  } catch {}
  return '';
}

function readDemoOverride() {
  try {
    const j = JSON.parse(fs.readFileSync(DEMO_FILE, 'utf8'));
    if (j && j.expires_at && Date.now() < j.expires_at) return j;
    try { fs.unlinkSync(DEMO_FILE); } catch {}
  } catch {}
  return null;
}

function writeStatusFiles(payload) {
  writeAtomic(JSON_OUT, JSON.stringify(payload, null, 2) + '\n');
  writeAtomic(PILL_OUT, payload.active ? `${payload.pill_text}\n` : '');
}

let state = loadState();
let activeTracked = null;
let tick = 0;

function writeIdle(lastStatus = 'idle') {
  const batt = readBatteryCached();
  const ram = readRamAvailGb();
  writeStatusFiles({
    active: false,
    task_num: state.task_counter,
    job_id: null,
    label: 'Idle',
    stage: 'idle',
    percent: 0,
    determinate: false,
    bar: '░░░░░░░░░░',
    detail: '',
    temp_c: batt.temp_c,
    battery_pct: batt.battery_pct,
    ram_avail_gb: ram,
    elapsed_sec: 0,
    elapsed_str: '00:00',
    pill_text: '',
    status: lastStatus,
    updated_at: new Date().toISOString(),
  });
}

writeIdle('idle');

async function loop() {
  while (true) {
    tick++;
    if (state.date !== todayStr()) {
      state = { date: todayStr(), task_counter: 0, jobs: {} };
      saveState(state);
    }

    const demo = readDemoOverride();
    const sessions = listStudioSessions();

    if (demo) {
      const elapsedSec = Math.max(0, Math.round((Date.now() - demo.started_ms) / 1000));
      const pct = Math.max(0, Math.min(100, Math.round(demo.percent)));
      const batt = readBatteryCached(tick === 1);
      const ram = readRamAvailGb();
      const bar = renderBar(pct, true, tick);
      const compactBar = renderBar(pct, true, tick, 6);
      const pillText = `#${demo.task_num} ${compactBar} ${pct}% ${batt.temp_c}°C`;

      const payload = {
        active: true,
        task_num: demo.task_num,
        job_id: demo.job_id,
        label: demo.label,
        stage: 'demo',
        percent: pct,
        determinate: true,
        bar,
        detail: demo.detail || `${pct}/100`,
        temp_c: batt.temp_c,
        battery_pct: batt.battery_pct,
        ram_avail_gb: ram,
        elapsed_sec: elapsedSec,
        elapsed_str: formatElapsed(elapsedSec),
        pill_text: pillText,
        status: 'running',
        updated_at: new Date().toISOString(),
      };

      activeTracked = {
        job_id: demo.job_id,
        task_num: demo.task_num,
        label: demo.label,
        started_ms: demo.started_ms,
        lastPayload: payload,
        isDemo: true,
      };

      writeStatusFiles(payload);
      postOngoingNotification(payload);
      await new Promise((r) => setTimeout(r, 1500));
      continue;
    }

    if (sessions.length > 0) {
      const current = sessions[0];
      if (!state.jobs[current.name]) {
        state.task_counter += 1;
        state.jobs[current.name] = {
          task_num: state.task_counter,
          started_ms: current.created * 1000,
        };
        saveState(state);
      }
      const meta = state.jobs[current.name];
      const logPath = path.join(LOG_DIR, `${current.name}.log`);
      const head = readHead(logPath);
      const tail = readTail(logPath);
      const label = inferLabel(current.name, head, tail);
      const prog = parseProgress(tail, tick);
      const batt = readBatteryCached();
      const ram = readRamAvailGb();
      const elapsedSec = Math.max(0, Math.round((Date.now() - meta.started_ms) / 1000));
      const elapsedStr = formatElapsed(elapsedSec);

      const pctShort = prog.determinate ? `${prog.percent}%` : elapsedStr;
      const compactBar = renderBar(prog.percent, prog.determinate, tick, 6);
      const pillText = `#${meta.task_num} ${compactBar} ${pctShort} ${batt.temp_c}°C`;

      const payload = {
        active: true,
        task_num: meta.task_num,
        active_count: sessions.length,
        job_id: current.name,
        label,
        stage: prog.stage,
        percent: prog.percent,
        determinate: prog.determinate,
        bar: prog.bar,
        detail: prog.detail,
        temp_c: batt.temp_c,
        battery_pct: batt.battery_pct,
        ram_avail_gb: ram,
        elapsed_sec: elapsedSec,
        elapsed_str: elapsedStr,
        pill_text: pillText,
        status: 'running',
        updated_at: new Date().toISOString(),
      };

      activeTracked = {
        job_id: current.name,
        task_num: meta.task_num,
        label,
        started_ms: meta.started_ms,
        lastPayload: payload,
        isDemo: false,
      };

      writeStatusFiles(payload);
      postOngoingNotification(payload);
      await new Promise((r) => setTimeout(r, 2500));
    } else {
      if (activeTracked) {
        let exitCode = 0;
        if (!activeTracked.isDemo) {
          const exitPath = path.join(LOG_DIR, `${activeTracked.job_id}.exit`);
          try {
            exitCode = Number(fs.readFileSync(exitPath, 'utf8').trim());
            if (Number.isNaN(exitCode)) exitCode = null;
          } catch {
            exitCode = null;
          }
        }

        const reapSummary = activeTracked.isDemo ? '' : runChromeReap();
        removeOngoingNotification();

        const batt = readBatteryCached(true);
        const ram = readRamAvailGb();
        const elapsedSec = Math.max(1, Math.round((Date.now() - activeTracked.started_ms) / 1000));
        const finalPayload = {
          ...activeTracked.lastPayload,
          active: false,
          percent: exitCode === 0 ? 100 : activeTracked.lastPayload.percent,
          bar: exitCode === 0 ? '▓▓▓▓▓▓▓▓▓▓' : activeTracked.lastPayload.bar,
          temp_c: batt.temp_c,
          battery_pct: batt.battery_pct,
          ram_avail_gb: ram,
          elapsed_sec: elapsedSec,
          elapsed_str: formatElapsed(elapsedSec),
          pill_text: '',
          status: exitCode === 0 || exitCode === null ? 'finished' : 'failed',
          exit_code: exitCode,
          reap_summary: reapSummary,
          updated_at: new Date().toISOString(),
        };

        writeStatusFiles(finalPayload);
        postDoneNotification(finalPayload, exitCode, reapSummary);
        activeTracked = null;
      }

      await new Promise((r) => setTimeout(r, 4000));
    }
  }
}

process.on('SIGTERM', () => {
  removeOngoingNotification();
  writeIdle('stopped');
  process.exit(0);
});
process.on('SIGINT', () => {
  removeOngoingNotification();
  writeIdle('stopped');
  process.exit(0);
});

loop().catch((err) => {
  console.error(err);
  process.exit(1);
});
