import { NextResponse } from "next/server";
import { callMcpTool, MCP_SERVERS } from "@/mcp/client";
import type { McpServerName } from "@/mcp/client";

export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse(null, { status: 404 });
  }

  const params = new URL(request.url).searchParams;
  const server = params.get("server") ?? "mrbilit";
  const tool = params.get("tool");

  if (!tool || !Object.hasOwn(MCP_SERVERS, server)) {
    return NextResponse.json(
      { error: "Unknown server or missing tool" },
      { status: 400 },
    );
  }

  let args: unknown;
  try {
    args = JSON.parse(params.get("args") ?? "{}");
  } catch {
    return NextResponse.json({ error: "args is not valid JSON" }, { status: 400 });
  }
  if (typeof args !== "object" || args === null || Array.isArray(args)) {
    return NextResponse.json({ error: "args must be an object" }, { status: 400 });
  }

  try {
    const result = await callMcpTool(
      server as McpServerName,
      tool,
      args as Record<string, unknown>,
    );
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}