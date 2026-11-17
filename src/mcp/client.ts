import "server-only";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// allowed list, not from user
export const MCP_SERVERS = {
  mrbilit: { command: "uvx", args: ["mrbilit-mcp"] },
} as const;

export type McpServerName = keyof typeof MCP_SERVERS;

const globalForMcp = globalThis as typeof globalThis & {
  mcpConnections?: Map<McpServerName, Promise<Client>>;
};
const connections = (globalForMcp.mcpConnections ??= new Map());

async function connect(name: McpServerName): Promise<Client> {
  const { command, args } = MCP_SERVERS[name];

  const client = new Client({ name: "trippo", version: "0.1.0" });
  client.onclose = () => connections.delete(name); // for next request after connection 

  await client.connect(new StdioClientTransport({ command, args: [...args] }));
  return client;
}

export function getMcpClient(name: McpServerName): Promise<Client> {
  let connection = connections.get(name);

  if (!connection) {
    connection = connect(name);
    connections.set(name, connection);
    connection.catch(() => connections.delete(name)); // don't catch failed request
  }

  return connection;
}

export async function listMcpTools(name: McpServerName) {
  const client = await getMcpClient(name);
  const { tools } = await client.listTools();
  return tools;
}

export class McpToolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "McpToolError";
  }
}

export async function callMcpTool(
  name: McpServerName,
  tool: string,
  args: Record<string, unknown>,
) {
  const client = await getMcpClient(name);
  return client.callTool({ name: tool, arguments: args }, undefined, {
    timeout: 60_000,
  });
}

/** Calls a tool and returns its JSON text payload, parsed but not validated. */
export async function callMcpJson(
  name: McpServerName,
  tool: string,
  args: Record<string, unknown>,
): Promise<unknown> {
  const result = await callMcpTool(name, tool, args);
  const content = result.content as
    | Array<{ type: string; text?: string }>
    | undefined;
  const text = content?.[0]?.type === "text" ? content[0].text : undefined;

  if (result.isError || text === undefined) {
    throw new McpToolError(`${tool} failed: ${text ?? "empty response"}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new McpToolError(`${tool} returned non-JSON: ${text.slice(0, 200)}`);
  }
}

