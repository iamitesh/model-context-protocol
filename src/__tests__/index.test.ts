import { describe, it } from "node:test";
import * as assert from "node:assert";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../index.js";

describe("Calculator MCP Server", () => {
  async function createTestClient(): Promise<Client> {
    const server = createServer();
    const client = new Client({ name: "test-client", version: "1.0.0" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await Promise.all([client.connect(clientTransport), server.connect(serverTransport)]);
    return client;
  }

  describe("tools", () => {
    it("should list available tools", async () => {
      const client = await createTestClient();
      const result = await client.listTools();
      const toolNames = result.tools.map((t) => t.name).sort();
      assert.deepStrictEqual(toolNames, ["add", "divide", "multiply", "subtract"]);
    });

    it("should add two numbers", async () => {
      const client = await createTestClient();
      const result = await client.callTool({ name: "add", arguments: { a: 3, b: 5 } });
      assert.deepStrictEqual(result.content, [{ type: "text", text: "8" }]);
    });

    it("should subtract two numbers", async () => {
      const client = await createTestClient();
      const result = await client.callTool({ name: "subtract", arguments: { a: 10, b: 4 } });
      assert.deepStrictEqual(result.content, [{ type: "text", text: "6" }]);
    });

    it("should multiply two numbers", async () => {
      const client = await createTestClient();
      const result = await client.callTool({ name: "multiply", arguments: { a: 6, b: 7 } });
      assert.deepStrictEqual(result.content, [{ type: "text", text: "42" }]);
    });

    it("should divide two numbers", async () => {
      const client = await createTestClient();
      const result = await client.callTool({ name: "divide", arguments: { a: 15, b: 3 } });
      assert.deepStrictEqual(result.content, [{ type: "text", text: "5" }]);
    });

    it("should return an error for division by zero", async () => {
      const client = await createTestClient();
      const result = await client.callTool({ name: "divide", arguments: { a: 10, b: 0 } });
      assert.strictEqual(result.isError, true);
      assert.deepStrictEqual(result.content, [{ type: "text", text: "Error: Division by zero" }]);
    });

    it("should handle decimal numbers", async () => {
      const client = await createTestClient();
      const result = await client.callTool({ name: "add", arguments: { a: 1.5, b: 2.3 } });
      assert.deepStrictEqual(result.content, [{ type: "text", text: "3.8" }]);
    });

    it("should handle negative numbers", async () => {
      const client = await createTestClient();
      const result = await client.callTool({ name: "multiply", arguments: { a: -3, b: 4 } });
      assert.deepStrictEqual(result.content, [{ type: "text", text: "-12" }]);
    });
  });

  describe("resources", () => {
    it("should list resources", async () => {
      const client = await createTestClient();
      const result = await client.listResources();
      assert.strictEqual(result.resources.length, 1);
      assert.strictEqual(result.resources[0].name, "server-info");
      assert.strictEqual(result.resources[0].uri, "info://server");
    });

    it("should read server-info resource", async () => {
      const client = await createTestClient();
      const result = await client.readResource({ uri: "info://server" });
      assert.strictEqual(result.contents.length, 1);
      const content = result.contents[0];
      assert.ok("text" in content);
      const info = JSON.parse(content.text as string);
      assert.strictEqual(info.name, "example-calculator-server");
      assert.strictEqual(info.version, "1.0.0");
      assert.deepStrictEqual(info.availableTools, ["add", "subtract", "multiply", "divide"]);
    });
  });

  describe("prompts", () => {
    it("should list prompts", async () => {
      const client = await createTestClient();
      const result = await client.listPrompts();
      assert.strictEqual(result.prompts.length, 1);
      assert.strictEqual(result.prompts[0].name, "solve-math");
    });

    it("should get a prompt with arguments", async () => {
      const client = await createTestClient();
      const result = await client.getPrompt({ name: "solve-math", arguments: { problem: "2 + 2" } });
      assert.strictEqual(result.messages.length, 1);
      assert.strictEqual(result.messages[0].role, "user");
      const content = result.messages[0].content;
      assert.strictEqual(content.type, "text");
      if (content.type === "text") {
        assert.ok(content.text.includes("2 + 2"));
        assert.ok(content.text.includes("math tutor"));
      }
    });
  });
});
