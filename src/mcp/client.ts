import "server-only";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

/**
 * Allowed MCP servers (never taken from user input), from github.com/sepehr071/iran-mcp.
 * Versions are pinned: these servers wrap undocumented site APIs and their output shape can
 * change between releases. Bump a version only after checking the adapter in `src/mcp/<server>/`.
 *
 * The sites block or time out requests from outside Iran. Each server reads its own proxy
 * variable (`proxyEnv`); `IRAN_MCP_PROXY` sets the same proxy for all of them.
 */
export const MCP_SERVERS = {
  mrbilit: { command: "uvx", args: ["mrbilit-mcp@0.5.2"], proxyEnv: "MRBILIT_MCP_PROXY" },
  alibaba: { command: "uvx", args: ["alibaba-ir-mcp@0.2.1"], proxyEnv: "ALIBABA_IR_MCP_PROXY" },
  jabama: { command: "uvx", args: ["jabama-mcp@0.5.2"], proxyEnv: "JABAMA_MCP_PROXY" },
  otaghak: { command: "uvx", args: ["otaghak-mcp@0.4.2"], proxyEnv: "OTAGHAK_MCP_PROXY" },
  snapp: { command: "uvx", args: ["snapp-mcp@0.4.2"], proxyEnv: "SNAPP_MCP_PROXY" },
  tiwall: { command: "uvx", args: ["tiwall-mcp@0.1.2"], proxyEnv: "TIWALL_MCP_PROXY" },
} as const;

export type McpServerName = keyof typeof MCP_SERVERS;

const globalForMcp = globalThis as typeof globalThis & {
  mcpConnections?: Map<McpServerName, Promise<Client>>;
};
const connections = (globalForMcp.mcpConnections ??= new Map());

async function connect(name: McpServerName): Promise<Client> {
  const { command, args, proxyEnv } = MCP_SERVERS[name];

  const client = new Client({ name: "trippo", version: "0.1.0" });
  client.onclose = () => connections.delete(name); // for next request after connection

  // The SDK passes only a minimal environment to child processes, so hand the proxy over.
  const proxy = process.env[proxyEnv] ?? process.env.IRAN_MCP_PROXY;
  const env = { ...getDefaultEnvironment(), ...(proxy ? { [proxyEnv]: proxy } : {}) };

  await client.connect(new StdioClientTransport({ command, args: [...args], env }));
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

