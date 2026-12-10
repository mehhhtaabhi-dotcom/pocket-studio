import http from "node:http";
import fs from "node:fs";
import crypto from "node:crypto";
import { TOKEN_FILE, textResult } from "./lib/guard.mjs";
import { handleMediaRequest, resolvePublicOrigin } from "./lib/mediaStore.mjs";
import { fsTools } from "./tools/fs.mjs";
import { shellTools } from "./tools/shell.mjs";
import { tmuxTools } from "./tools/tmux.mjs";
import { deviceTools } from "./tools/device.mjs";
import { mediaTools } from "./tools/media.mjs";

const VERSION = "2.1.0";
const PORT = Number(process.env.PORT || 8765);
const HOST = "127.0.0.1";
const TOKEN = fs.readFileSync(TOKEN_FILE, "utf8").trim();
const ALL_TOOLS = [...fsTools, ...shellTools, ...tmuxTools, ...deviceTools, ...mediaTools];
const TOOL_MAP = new Map(ALL_TOOLS.map((t) => [t.name, t]));
const TOOL_SCHEMAS = ALL_TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema }));

function safeEq(a, b) {
  const ba = Buffer.from(a || "");
  const bb = Buffer.from(b || "");
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function isAuthed(req, pathname) {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ") && safeEq(auth.slice(7).trim(), TOKEN)) return true;
  const parts = pathname.split("/").filter(Boolean);
  return parts.some((seg) => safeEq(seg, TOKEN));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 2 * 1024 * 1024) reject(new Error("Payload too large"));
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

async function handleRpc(msg, ctx) {
  const { id, method, params = {} } = msg;
  if (id === undefined || id === null) return null; // notification
  try {
    if (method === "initialize") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params.protocolVersion || "2025-03-26",
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: "pocket-studio-mcp", version: VERSION }
        }
      };
    }
    if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
    if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOL_SCHEMAS } };
    if (method === "tools/call") {
      const tool = TOOL_MAP.get(params.name);
      if (!tool) return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${params.name}` } };
      try {
        const result = await tool.handler(params.arguments || {}, ctx);
        return { jsonrpc: "2.0", id, result };
      } catch (err) {
        return { jsonrpc: "2.0", id, result: textResult({ error: err.message }, true) };
      }
    }
    return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
  } catch (err) {
    return { jsonrpc: "2.0", id, error: { code: -32603, message: err.message } };
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Mcp-Session-Id, Range");
  res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, POST, DELETE, OPTIONS");
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  if (req.method === "GET" && url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true, version: VERSION, tools: TOOL_SCHEMAS.length }));
  }
  if (handleMediaRequest(req, res, url)) return;
  if (!isAuthed(req, url.pathname)) return res.writeHead(404).end("Not found");
  if (req.method === "DELETE") return res.writeHead(204).end();
  if (req.method === "GET") return res.writeHead(405, { Allow: "POST, DELETE, OPTIONS" }).end();
  if (req.method !== "POST") return res.writeHead(405).end();

  try {
    const payload = JSON.parse(await readBody(req));
    const ctx = { origin: resolvePublicOrigin(req, HOST, PORT) };
    const isBatch = Array.isArray(payload);
    const results = (await Promise.all((isBatch ? payload : [payload]).map((m) => handleRpc(m, ctx)))).filter(Boolean);
    if (results.length === 0) return res.writeHead(202).end();
    const headers = { "Content-Type": "application/json" };
    if (!isBatch && payload.method === "initialize") headers["Mcp-Session-Id"] = crypto.randomUUID();
    res.writeHead(200, headers);
    res.end(JSON.stringify(isBatch ? results : results[0]));
  } catch (err) {
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Pocket Studio MCP v${VERSION} listening on http://${HOST}:${PORT} (${TOOL_SCHEMAS.length} tools)`);
});
