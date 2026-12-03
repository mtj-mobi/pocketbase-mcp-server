import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import PocketBase from 'pocketbase';
import { z } from 'zod';

const url = process.env.POCKETBASE_URL;
try {
  const parsed = new URL(url);
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error();
  }
} catch {
  console.error('Set POCKETBASE_URL to a valid HTTP(S) PocketBase URL without credentials, a query, or a fragment.');
  process.exit(1);
}

const pb = new PocketBase(url);
pb.autoCancellation(false);
if (process.env.POCKETBASE_TOKEN) {
  pb.authStore.save(process.env.POCKETBASE_TOKEN, null);
}

const server = new McpServer({ name: 'pocketbase-mcp-server', version: '1.0.0' });
const identifier = z.string().regex(/^[A-Za-z0-9_-]+$/);

async function result(operation) {
  try {
    return { content: [{ type: 'text', text: JSON.stringify(await operation()) }] };
  } catch (error) {
    const status = Number.isInteger(error.status) && error.status > 0 ? ` (HTTP ${error.status})` : '';
    return { isError: true, content: [{ type: 'text', text: `PocketBase request failed${status}.` }] };
  }
}

server.registerTool('list_records', {
  description: 'List a page of records from a PocketBase collection.',
  inputSchema: {
    collection: identifier.describe('Collection name or ID'),
    page: z.number().int().min(1).optional().describe('Page number (default 1)'),
    perPage: z.number().int().min(1).max(100).optional().describe('Records per page (default 20, maximum 100)')
  },
  annotations: { readOnlyHint: true }
}, ({ collection, page = 1, perPage = 20 }) =>
  result(() => pb.collection(collection).getList(page, perPage))
);

server.registerTool('get_record', {
  description: 'Get one record from a PocketBase collection by ID.',
  inputSchema: {
    collection: identifier.describe('Collection name or ID'),
    id: identifier.describe('Record ID')
  },
  annotations: { readOnlyHint: true }
}, ({ collection, id }) => result(() => pb.collection(collection).getOne(id)));

await server.connect(new StdioServerTransport());
