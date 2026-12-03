# PocketBase MCP server

A small, read-only MCP server for listing and retrieving records from any
PocketBase collection. It communicates with an MCP client over stdio and uses
the PocketBase collection API.

## Setup

Requires Node.js 20 or newer and a running PocketBase instance.

```sh
npm install
POCKETBASE_URL=http://127.0.0.1:8090 npm start
```

Configure an MCP client to launch the server using an absolute path, for example:

```json
{
  "mcpServers": {
    "pocketbase": {
      "command": "node",
      "args": ["/absolute/path/to/pocketbase-mcp-server/index.js"],
      "env": {
        "POCKETBASE_URL": "http://127.0.0.1:8090",
        "POCKETBASE_TOKEN": "optional-user-token"
      }
    }
  }
}
```

Omit `POCKETBASE_TOKEN` for anonymous access. Otherwise, supply a valid
PocketBase authentication token; the server does not log in or refresh it.
Restart the server with a new token when it expires. PocketBase collection
access rules apply to both tools.

## Tools

- `list_records`: takes `collection` and optional `page` (default 1) and
  `perPage` (default 20, maximum 100).
- `get_record`: takes `collection` and a record `id`.

Both tools return the PocketBase response as JSON text. Collection names,
collection IDs, and record IDs may contain letters, digits, underscores, and
hyphens.

## Security

Use an account with only the required collection permissions, rather than a
superuser token. Keep tokens out of source control and use HTTPS when connecting
to a remote PocketBase instance. The MCP client can expose returned records to
its model; only connect a client you trust and grant access to data it may see.