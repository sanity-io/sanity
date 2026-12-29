import {setTimeout as sleep} from 'node:timers/promises'

import {type Check, type CheckContext} from './checks'
import {type PageTool, type PageToolClient} from './mcpClient'

const DISCOVERY_TIMEOUT_MS = 10_000

export type CheckOutcome =
  | {check: Check; type: 'passed'}
  | {check: Check; type: 'not-listed'; error: string}
  | {check: Check; type: 'failed'; error: string}

/** Tools register in an effect, so a page that has just rendered may not list them yet. */
const discoverTools = async (tools: PageToolClient, names: Set<string>): Promise<PageTool[]> => {
  const deadline = Date.now() + DISCOVERY_TIMEOUT_MS
  while (true) {
    const listed = await tools.listTools()
    const isComplete = [...names].every((name) => listed.some((tool) => tool.name === name))
    if (isComplete || Date.now() > deadline) {
      return listed
    }
    await sleep(500)
  }
}

export const runChecks = async (
  checks: Check[],
  context: CheckContext,
): Promise<CheckOutcome[]> => {
  const listed = await discoverTools(context.tools, new Set(checks.map((check) => check.tool)))
  const outcomes: CheckOutcome[] = []
  for (const check of checks) {
    if (!listed.some((tool) => tool.name === check.tool)) {
      outcomes.push({check, type: 'not-listed', error: `The page does not list "${check.tool}"`})
      continue
    }
    try {
      await check.run(context)
      outcomes.push({check, type: 'passed'})
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      outcomes.push({check, type: 'failed', error: message})
    }
  }
  return outcomes
}
