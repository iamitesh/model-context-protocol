import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

/**
 * Create and configure the MCP server with example tools, resources, and prompts.
 */
export function createServer(): McpServer {
  const server = new McpServer({
    name: "example-calculator-server",
    version: "1.0.0",
  });

  // ── Tools ──────────────────────────────────────────────────────────────

  server.tool(
    "add",
    "Add two numbers together",
    { a: z.number().describe("First number"), b: z.number().describe("Second number") },
    async ({ a, b }) => ({
      content: [{ type: "text", text: String(a + b) }],
    })
  );

  server.tool(
    "subtract",
    "Subtract the second number from the first",
    { a: z.number().describe("Number to subtract from"), b: z.number().describe("Number to subtract") },
    async ({ a, b }) => ({
      content: [{ type: "text", text: String(a - b) }],
    })
  );

  server.tool(
    "multiply",
    "Multiply two numbers together",
    { a: z.number().describe("First number"), b: z.number().describe("Second number") },
    async ({ a, b }) => ({
      content: [{ type: "text", text: String(a * b) }],
    })
  );

  server.tool(
    "divide",
    "Divide the first number by the second",
    { a: z.number().describe("Dividend"), b: z.number().describe("Divisor (must not be zero)") },
    async ({ a, b }) => {
      if (b === 0) {
        return {
          content: [{ type: "text", text: "Error: Division by zero" }],
          isError: true,
        };
      }
      return {
        content: [{ type: "text", text: String(a / b) }],
      };
    }
  );

  // ── Resources ──────────────────────────────────────────────────────────

  server.resource(
    "server-info",
    "info://server",
    { description: "Information about the calculator server" },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          text: JSON.stringify(
            {
              name: "example-calculator-server",
              version: "1.0.0",
              description: "An MCP server that provides basic arithmetic operations",
              availableTools: ["add", "subtract", "multiply", "divide"],
            },
            null,
            2
          ),
        },
      ],
    })
  );

  // ── Prompts ────────────────────────────────────────────────────────────

  server.prompt(
    "solve-math",
    "Help solve a math problem step by step",
    { problem: z.string().describe("The math problem to solve") },
    ({ problem }) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: `You are a helpful math tutor. Please solve the following problem step by step, explaining each step clearly:\n\n${problem}`,
          },
        },
      ],
    })
  );

  return server;
}

/**
 * Start the MCP server using stdio transport.
 */
async function main(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error: unknown) => {
  console.error("Server error:", error);
  process.exit(1);
});
