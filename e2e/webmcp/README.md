# WebMCP harness

Checks that an MCP client can list and call the tools a running Studio page registers through
[WebMCP](https://developer.chrome.com/docs/ai/webmcp).

```bash
pnpm build                                        # once
pnpm --filter e2e exec playwright install chromium # once
STUDIO_AUTH_TOKEN=... pnpm --filter e2e webmcp
```

It uses the dev server on `http://localhost:3333`, or starts one and stops it afterwards. The exit
code is 0 only when every check and scenario passes, the negative control fails because the tools
are not listed, and the test documents are deleted.

| Flag                  | Effect                                                    |
| --------------------- | --------------------------------------------------------- |
| `--verbose`           | Prints every MCP call and response                        |
| `--headed`            | Shows the browser                                         |
| `--record <file.mp4>` | Records the Studio with the MCP calls drawn over the page |

## How it works

```
MCP SDK client -- stdio --> chrome-devtools-mcp -- DevTools protocol --> Chromium -- WebMCP --> Studio page
```

- **Native:** Chromium's own `document.modelContext`, switched on with `--enable-features=WebMCP`.
- **Bridged:** `chrome-devtools-mcp` exposes the page's tools as `list_webmcp_tools` and
  `execute_webmcp_tool`. The Studio's tools are not MCP tools of their own in `tools/list`.
- Nothing is polyfilled, except in the scenarios that say so.

The negative control runs the same checks against `/stega`, which has the same project, dataset and
shared schema as `/test`, but sets `beta.webmcp.enabled` to `false` and has neither the `webMcp()` nor
the `webMcpDemo()` plugin. The run also
fails if that page lists any `studio_` tool. `/test` has no WebMCP config, because Studio tools must
work without any. Keep both workspaces that way.

## Scenarios

`scenarios.ts` covers what needs a browser context of its own: each browser API alone and both
together, a workspace switch, signing out, and a browser without WebMCP.

- The Chromium that Playwright installs has no `window.toolManager`. A test double that
  follows the W3C draft checks the shape of each tool, then passes it on to `document.modelContext`,
  so the MCP client can still call it.
- The sign-out request is intercepted. Letting it through would end the session of everyone who uses
  the token.

## Errors from `studio_*` tools

A failed call has the status `Completed` and returns this instead of throwing, because Chrome hides
the message of an error from agents in the page:

```json
{"isError": true, "code": "INVALID_INPUT", "message": "\"documentId\" is required"}
```

Check `output.isError`, not only `status`.

## Data

`/test` uses the shared `test` dataset. The harness only writes and deletes documents whose ID starts
with `webmcp-poc-`, and deletes them after every run. Leftovers from a killed run are deleted by the
next run once they are an hour old.

## Add a tool

Tools named `studio_*` are part of Studio and live in `packages/sanity/src/core/webmcp/tools`. The
steps below add a tool to the test Studio's own `webMcp()` plugin instead.

1. Create `dev/test-studio/plugins/webmcp/tools/<name>.ts` that exports a `CreateWebMcpTool`. Copy
   `getDocument.ts` for a read or `setStringField.ts` for a write.
2. Add it to `toolFactories` in `tools/index.ts`.
3. If it needs more of the Studio, extend `StudioToolContext` and fill it in
   `useRegisterWebMcpTools.ts`.

Chrome does not validate a call against `inputSchema`, so check the input in `execute` (see
`readString.ts`). Throw to report an error. A tool that writes should resolve only once the change is
saved.

Capabilities of the test Studio live in `dev/test-studio/plugins/webmcp-demo`, with their document type
`webmcpArticle`. `fixture.createArticle()` creates one, and it is deleted after the run. `demo_confirm` changes
nothing and exists to check the confirmation dialog. A `consequential` capability waits for the user:
start the call without awaiting it, then click in `page`.

## Add a check

Add an entry to `checks` in `checks.ts`:

```ts
{
  name: 'what must be true',
  tool: 'my_tool',
  run: async ({tools, page, fixture}) => {
    const {status, output} = await tools.callTool('my_tool', {documentId: fixture.documentId})
    assert.equal(status, 'Completed')
  },
}
```

The runner checks that the page lists `tool` first, and adds the check to the negative control. Use
`fixture.readDraft()` for the dataset and `page` for the Studio UI. `status` is `Error` when a tool
of the test Studio's plugin threw, and `NotCalled` when the call never reached the page.
