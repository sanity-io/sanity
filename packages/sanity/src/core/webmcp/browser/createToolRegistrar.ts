import {isRecord} from '../../util/isRecord'
import {CapabilityError} from '../errors'
import {type AgentTool, type AgentToolHost} from '../types'

/** @internal */
export interface ToolRegistrar {
  /** Makes the browser offer exactly these tools. The first tool with a name wins. */
  sync: (tools: readonly AgentTool[]) => void
  /** Removes every tool and aborts the calls in progress. */
  dispose: () => void
}

interface Registration {
  tool: AgentTool
  controller: AbortController
}

/**
 * Keeps the tools a browser offers in step with a list. Problems are reported in the console and
 * never thrown.
 *
 * @internal
 */
export const createToolRegistrar = (host: AgentToolHost): ToolRegistrar => {
  const session = new AbortController()
  const registrations = new Map<string, Registration>()
  const reported = new Set<string>()

  const reportOnce = (key: string, report: () => void) => {
    if (reported.has(key)) return
    reported.add(key)
    report()
  }

  const reportFailure = (name: string, error: unknown) => {
    // A page that embeds the Studio decides whether it may offer tools, so one message covers every tool
    if (isRecord(error) && error.name === 'NotAllowedError') {
      reportOnce('NotAllowedError', () =>
        console.warn('This page does not allow WebMCP tools', error),
      )
      return
    }
    reportOnce(name, () => console.warn(`Could not register the WebMCP tool "${name}"`, error))
  }

  /**
   * Ends calls with the workspace and session they belong to. Removing a single tool leaves its
   * calls alone, because a tool may itself close the view that offers it.
   */
  const bindToSession = (tool: AgentTool): AgentTool => ({
    ...tool,
    execute: (input, {signal}) => {
      if (session.signal.aborted) {
        throw new CapabilityError(
          'WORKSPACE_CLOSED',
          'The workspace this tool belongs to is no longer open. List the tools again.',
        )
      }
      return tool.execute(input, {
        signal: signal ? AbortSignal.any([signal, session.signal]) : session.signal,
      })
    },
  })

  const register = async (tool: AgentTool) => {
    const controller = new AbortController()
    registrations.set(tool.name, {tool, controller})
    try {
      await host.register(bindToSession(tool), {signal: controller.signal})
    } catch (error) {
      if (controller.signal.aborted) return
      // Forgotten, so that the next `sync` tries again: the name may be free by then
      registrations.delete(tool.name)
      reportFailure(tool.name, error)
    }
  }

  const unregister = (name: string, {controller}: Registration) => {
    registrations.delete(name)
    controller.abort()
  }

  return {
    sync: (tools) => {
      if (session.signal.aborted) return

      const wanted = new Map<string, AgentTool>()
      for (const tool of tools) {
        if (wanted.has(tool.name)) {
          reportOnce(tool.name, () =>
            console.warn(
              `Several WebMCP tools are named "${tool.name}". Only the first is offered.`,
            ),
          )
        } else {
          wanted.set(tool.name, tool)
        }
      }

      for (const [name, registration] of registrations) {
        if (wanted.get(name) !== registration.tool) unregister(name, registration)
      }
      for (const [name, tool] of wanted) {
        if (!registrations.has(name)) void register(tool)
      }
    },
    dispose: () => {
      for (const [name, registration] of registrations) unregister(name, registration)
      session.abort()
    },
  }
}
