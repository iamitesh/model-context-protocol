# MCP Calculator Server

A basic [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server built with the official TypeScript SDK. This project demonstrates how to create an MCP server with example **tools**, **resources**, and **prompts** using a calculator use case.

## What is MCP?

The Model Context Protocol allows applications to provide context for LLMs in a standardized way. MCP servers expose:

- **Tools** – actions that LLMs can invoke (e.g., calculations, API calls)
- **Resources** – read-only data that clients can access (e.g., configuration, documents)
- **Prompts** – reusable templates for consistent interactions with models

## Features

This example server provides:

| Type     | Name          | Description                                     |
| -------- | ------------- | ----------------------------------------------- |
| Tool     | `add`         | Add two numbers together                        |
| Tool     | `subtract`    | Subtract the second number from the first       |
| Tool     | `multiply`    | Multiply two numbers together                   |
| Tool     | `divide`      | Divide the first number by the second            |
| Resource | `server-info` | Server metadata and list of available tools      |
| Prompt   | `solve-math`  | Step-by-step math problem solving template       |

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm

## Setup

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run the server (stdio transport)
npm start
```

## Usage with Claude Desktop

Add the following to your Claude Desktop configuration file (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "calculator": {
      "command": "node",
      "args": ["/absolute/path/to/model-context-protocol/build/index.js"]
    }
  }
}
```

Once configured, Claude can use the calculator tools directly in conversation:

- *"What is 42 multiplied by 17?"* → calls the `multiply` tool
- *"Divide 100 by 3"* → calls the `divide` tool
- *"Help me solve: what is the area of a circle with radius 5?"* → uses the `solve-math` prompt

## Running Tests

```bash
npm run build
npm test
```

## Project Structure

```
├── src/
│   ├── index.ts              # MCP server with tools, resources, and prompts
│   └── __tests__/
│       └── index.test.ts      # Tests using in-memory MCP client
├── package.json
├── tsconfig.json
└── README.md
```

## License

ISC
