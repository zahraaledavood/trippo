import { NextResponse } from "next/server";
import { listMcpTools, MCP_SERVERS } from "@/mcp/client";
import type { McpServerName } from "@/mcp/client";


export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse(null, { status: 404 });
  }

  const server = new URL(request.url).searchParams.get("server") ?? "mrbilit";
  if (!Object.hasOwn(MCP_SERVERS, server)) {
    return NextResponse.json({ error: "Unknown server" }, { status: 400 });
  }

  try {
    const tools = await listMcpTools(server as McpServerName);
    return NextResponse.json(
      tools.map(({ name, description, inputSchema }) => ({
        name,
        description,
        inputSchema,
      })),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}