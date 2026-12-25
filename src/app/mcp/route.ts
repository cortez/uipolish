import { NextResponse, after } from "next/server";
import {
  PROMPTS,
  SERVER_INSTRUCTIONS,
  TOOLS,
  callTool,
  getPrompt,
  listResources,
  readResource,
} from "@/lib/mcp/tools";
import { SITE_VERSION } from "@/lib/seo/site";
import { recordMcpToolCall } from "@/lib/stats";

export const runtime = "nodejs";

// Minimal MCP server: JSON-RPC 2.0 over one HTTP POST endpoint (Streamable
// HTTP transport). Serves tools, slash prompts, and @-mentionable rule
// resources from static in-memory data with zero file reads per request.

type JsonRpcRequest = {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
};

type JsonRpcResponse =
  | { jsonrpc: "2.0"; id: string | number | null; result: unknown }
  | { jsonrpc: "2.0"; id: string | number | null; error: { code: number; message: string } };

const PARSE_ERROR = -32700;
const INVALID_REQUEST = -32600;
const METHOD_NOT_FOUND = -32601;
const INVALID_PARAMS = -32602;
const INTERNAL_ERROR = -32603;

const SERVER_INFO = { name: "uipolish", version: SITE_VERSION };
const CORS = { "access-control-allow-origin": "*" };
const GET_CACHE = { ...CORS, "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800" };

const INITIALIZE_RESULT = {
  protocolVersion: "2024-11-05",
  capabilities: {
    tools: { listChanged: false },
    prompts: { listChanged: false },
    resources: { listChanged: false },
  },
  serverInfo: SERVER_INFO,
  instructions: SERVER_INSTRUCTIONS,
};
const TOOLS_LIST_RESULT = { tools: TOOLS };
const PROMPTS_LIST_RESULT = { prompts: PROMPTS };
const INFO_PAYLOAD = {
  message: "UI Polish MCP server. Polish any frontend from your coding agent. POST JSON-RPC 2.0 requests here.",
  serverInfo: SERVER_INFO,
  tools: TOOLS.map((t) => ({ name: t.name, description: t.description })),
  prompts: PROMPTS.map((p) => ({ name: p.name, description: p.description })),
  fallbacks: {
    skill: "https://uipolish.com/skill.md",
    llms: "https://uipolish.com/llms.txt",
    docs: "https://uipolish.com/docs/polish",
    openapi: "https://uipolish.com/openapi.json",
  },
};

const ok = (id: JsonRpcRequest["id"], result: unknown): JsonRpcResponse => ({ jsonrpc: "2.0", id: id ?? null, result });
const err = (id: JsonRpcRequest["id"], code: number, message: string): JsonRpcResponse => ({
  jsonrpc: "2.0",
  id: id ?? null,
  error: { code, message },
});

async function dispatch(req: JsonRpcRequest): Promise<JsonRpcResponse | null> {
  switch (req.method) {
    case "initialize":
      return ok(req.id, INITIALIZE_RESULT);
    case "initialized":
    case "notifications/initialized":
    case "notifications/cancelled":
      return null;
    case "ping":
      return ok(req.id, {});
    case "tools/list":
      return ok(req.id, TOOLS_LIST_RESULT);
    case "tools/call": {
      const name = typeof req.params?.name === "string" ? req.params.name : "";
      const args = (req.params?.arguments as Record<string, unknown>) ?? {};
      try {
        const result = await callTool(name, args);
        if (result && !result.isError) after(() => recordMcpToolCall());
        return result ? ok(req.id, result) : err(req.id, METHOD_NOT_FOUND, `Tool not found: ${name}`);
      } catch (e) {
        return err(req.id, INTERNAL_ERROR, (e as Error).message);
      }
    }
    case "prompts/list":
      return ok(req.id, PROMPTS_LIST_RESULT);
    case "prompts/get": {
      const name = typeof req.params?.name === "string" ? req.params.name : "";
      const args = (req.params?.arguments as Record<string, unknown>) ?? {};
      const prompt = await getPrompt(name, args);
      return prompt ? ok(req.id, prompt) : err(req.id, INVALID_PARAMS, `Prompt not found: ${name}`);
    }
    case "resources/list":
      return ok(req.id, { resources: await listResources() });
    case "resources/templates/list":
      return ok(req.id, { resourceTemplates: [] });
    case "resources/read": {
      const uri = typeof req.params?.uri === "string" ? req.params.uri : "";
      const resource = await readResource(uri);
      return resource
        ? ok(req.id, { contents: [resource] })
        : err(req.id, INVALID_PARAMS, `Resource not found: ${uri}`);
    }
    default:
      return err(req.id, METHOD_NOT_FOUND, `Method not found: ${req.method}`);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(err(null, PARSE_ERROR, "Parse error"), { status: 400, headers: CORS });
  }

  const isBatch = Array.isArray(body);
  const requests = (isBatch ? body : [body]) as JsonRpcRequest[];
  const responses: JsonRpcResponse[] = [];
  for (const r of requests) {
    if (!r || r.jsonrpc !== "2.0" || typeof r.method !== "string") {
      responses.push(err(r?.id ?? null, INVALID_REQUEST, "Invalid Request"));
      continue;
    }
    const res = await dispatch(r);
    if (res) responses.push(res);
  }

  if (!isBatch && responses.length === 0) return new NextResponse(null, { status: 202, headers: CORS });
  return NextResponse.json(isBatch ? responses : responses[0], { headers: CORS });
}

export async function GET() {
  return NextResponse.json(INFO_PAYLOAD, { headers: GET_CACHE });
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      ...CORS,
      "access-control-allow-methods": "POST, GET, OPTIONS",
      "access-control-allow-headers": "content-type, authorization, mcp-protocol-version",
    },
  });
}
