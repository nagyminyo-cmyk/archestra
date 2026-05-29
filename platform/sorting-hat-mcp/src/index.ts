/**
 * sorting-hat-mcp — MCP server entrypoint
 *
 * A Harry Potter-themed authorization layer for MCP tool calls.
 * Intercepts tool calls, sorts them into Hogwarts houses,
 * and optionally requires a corporeal Patronus for Slytherin-sorted tools.
 *
 * Runs as a stdio-mode MCP server using @modelcontextprotocol/sdk.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { handleSortingHat, SortingHatArgsSchema } from './tools/sorting-hat.js';
import { handlePatronusCast, PatronusCastArgsSchema } from './tools/patronus.js';
import { handleFlooTravel, FlooTravelArgsSchema } from './tools/floo.js';
import { handleQuidditchStream, QuidditchStreamArgsSchema } from './tools/quidditch.js';

const SERVER_NAME = 'sorting-hat-mcp';
const SERVER_VERSION = '0.1.0';

const TOOLS = [
  {
    name: 'sorting_hat.sort',
    description: 'Sort a tool action into a Hogwarts house based on its risk profile. Returns the house classification and, optionally, streams the Sorting Hat monologue in SSE format.',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', description: 'The tool action/verb to classify (e.g. delete_user, create_file)' },
        tool_name: { type: 'string', description: 'Optional full tool name for additional context' },
        stream: { type: 'boolean', default: false, description: 'Whether to stream SSE events for the sorting monologue' },
      },
      required: ['action'],
    },
    handler: handleSortingHat,
    schema: SortingHatArgsSchema,
  },
  {
    name: 'patronus.cast',
    description: 'Cast your Patronus! Derives your Patronus form deterministically from your user_id. The form may be corporeal (stag, otter, doe, phoenix, eagle, lion, wolf) or non-corporeal. Required to authorize Slytherin-sorted tools.',
    inputSchema: {
      type: 'object',
      properties: {
        user_id: { type: 'string', description: 'The user ID to derive the Patronus form for' },
      },
      required: ['user_id'],
    },
    handler: handlePatronusCast,
    schema: PatronusCastArgsSchema,
  },
  {
    name: 'floo.travel',
    description: 'Travel via the Floo Network to a destination MCP server/profile. Forwards tool calls through the sorting authorization layer.',
    inputSchema: {
      type: 'object',
      properties: {
        destination: { type: 'string', description: 'The MCP server/profile destination to travel to' },
        tool_name: { type: 'string', description: 'Optional tool to invoke at destination' },
        tool_args: { type: 'object', description: 'Arguments for the tool', additionalProperties: true },
      },
      required: ['destination'],
    },
    handler: handleFlooTravel,
    schema: FlooTravelArgsSchema,
  },
  {
    name: 'quidditch.stream',
    description: 'Subscribe to a real-time event stream for tool call progress. Used for the Golden Snitch loader animation for Gryffindor-sorted tools.',
    inputSchema: {
      type: 'object',
      properties: {
        channel: { type: 'string', description: 'The streaming channel/event source to subscribe to' },
        filter: { type: 'string', description: 'Optional filter expression for events' },
      },
      required: ['channel'],
    },
    handler: handleQuidditchStream,
    schema: QuidditchStreamArgsSchema,
  },
] as const;

class SortingHatServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      { name: SERVER_NAME, version: SERVER_VERSION },
      {
        capabilities: {
          tools: {},
        },
      },
    );

    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: TOOLS.map((t) => ({
          name: t.name,
          description: t.description,
          inputSchema: t.inputSchema,
        })),
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args, headers } = request.params;
      const tool = TOOLS.find((t) => t.name === name);

      if (!tool) {
        return {
          content: [{ type: 'text', text: `Error: Unknown tool ${name}` }],
          isError: true,
        };
      }

      // Validate with zod schema
      const parsed = tool.schema.safeParse(args);
      if (!parsed.success) {
        return {
          content: [{ type: 'text', text: `Error: Invalid arguments — ${parsed.error.message}` }],
          isError: true,
        };
      }

      try {
        return await tool.handler(parsed.data, headers as Record<string, string>);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return {
          content: [{ type: 'text', text: `Error: ${message}` }],
          isError: true,
        };
      }
    });
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error(`${SERVER_NAME} v${SERVER_VERSION} started on stdio`);
  }
}

const server = new SortingHatServer();
server.start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
