import {createRequire} from 'node:module'
import path from 'node:path'

import {Client} from '@modelcontextprotocol/client'
import {StdioClientTransport} from '@modelcontextprotocol/client/stdio'

const require = createRequire(import.meta.url)

export interface PageTool {
  name: string
  description: string
  inputSchema?: unknown
}

export interface PageToolResult {
  status: string
  output?: unknown
  error?: string
}

/** What an MCP client can do with the WebMCP tools of one browser page. */
export interface PageToolClient {
  listTools: () => Promise<PageTool[]>
  callTool: (name: string, input: Record<string, unknown>) => Promise<PageToolResult>
}

export interface McpConnection {
  serverName: string
  forPage: (url: string) => Promise<PageToolClient>
  close: () => Promise<void>
}

export type McpLog = (line: string) => void

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isPageTool = (value: unknown): value is PageTool =>
  isRecord(value) && typeof value.name === 'string' && typeof value.description === 'string'

const isPage = (value: unknown): value is {id: number; url: string} =>
  isRecord(value) && typeof value.id === 'number' && typeof value.url === 'string'

const isPageToolResult = (value: unknown): value is PageToolResult =>
  isRecord(value) && typeof value.status === 'string'

/** The server prints the JSON result first, and may add Markdown sections such as console errors. */
const parseToolResult = (text: string): PageToolResult => {
  const [json] = text.split('\n## ')
  const result: unknown = JSON.parse(json)
  if (!isPageToolResult(result)) {
    throw new Error(`Unexpected execute_webmcp_tool response: ${text}`)
  }
  return result
}

const resolveServerPath = (): string => {
  const manifestPath = require.resolve('chrome-devtools-mcp/package.json')
  const manifest: {bin: Record<string, string>} = require(manifestPath)
  return path.join(path.dirname(manifestPath), manifest.bin['chrome-devtools-mcp'])
}

/**
 * Starts Google's `chrome-devtools-mcp` as a child process and connects the MCP SDK client to it
 * over stdio. The server reads the page's tools from Chrome over the DevTools protocol.
 */
export const connectMcpClient = async (browserUrl: string, log: McpLog): Promise<McpConnection> => {
  const client = new Client({name: 'sanity-webmcp-harness', version: '1.0.0'})
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [
        resolveServerPath(),
        `--browserUrl=${browserUrl}`,
        '--categoryExperimentalWebmcp',
        '--experimentalStructuredContent',
        '--no-usage-statistics',
      ],
      stderr: 'ignore',
    }),
  )

  const call = async (name: string, args: Record<string, unknown>) => {
    log(`-> tools/call ${name} ${JSON.stringify(args)}`)
    const result = await client.callTool({name, arguments: args})
    const text = result.content.map((item) => (item.type === 'text' ? item.text : '')).join('\n')
    return {
      isError: result.isError === true,
      text,
      structured: isRecord(result.structuredContent) ? result.structuredContent : {},
    }
  }

  const forPage = async (url: string): Promise<PageToolClient> => {
    const {structured, text} = await call('list_pages', {})
    const pages = Array.isArray(structured.pages) ? structured.pages.filter(isPage) : []
    const page = pages.find((candidate) => candidate.url === url)
    if (!page) {
      throw new Error(`No open page with the URL ${url}. The MCP server returned:\n${text}`)
    }
    const pageId = page.id

    return {
      listTools: async () => {
        const response = await call('list_webmcp_tools', {pageId})
        if (response.isError || !Array.isArray(response.structured.webmcpTools)) {
          throw new Error(`list_webmcp_tools failed: ${response.text}`)
        }
        const tools = response.structured.webmcpTools.filter(isPageTool)
        log(`<- ${tools.length} page tool(s): ${tools.map((tool) => tool.name).join(', ')}`)
        return tools
      },
      callTool: async (toolName, input) => {
        const response = await call('execute_webmcp_tool', {
          pageId,
          toolName,
          input: JSON.stringify(input),
        })
        // `isError` means the call never reached the page. An error thrown by the page's tool
        // arrives as a normal result with the status "Error".
        const result = response.isError
          ? {status: 'NotCalled', error: response.text}
          : parseToolResult(response.text)
        log(`<- ${JSON.stringify(result)}`)
        return result
      },
    }
  }

  return {
    serverName: `${client.getServerVersion()?.name} ${client.getServerVersion()?.version}`,
    forPage,
    close: () => client.close(),
  }
}
