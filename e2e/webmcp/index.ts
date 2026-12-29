import {parseArgs} from 'node:util'

import {checks} from './checks'
import {CONTROL_WORKSPACE_PATH, STUDIO_TOOL_PREFIX, WORKSPACE_PATH} from './config'
import {defineFixture, removeStaleFixtures} from './dataset'
import {connectMcpClient} from './mcpClient'
import {createRecording} from './recording'
import {type CheckOutcome, runChecks} from './runChecks'
import {type Scenario, type ScenarioContext, scenarios} from './scenarios'
import {createStudioContext, ensureStudio, launchStudioBrowser, openDocument} from './studio'

type Cleanup = () => Promise<void> | void

const {values: flags} = parseArgs({
  options: {
    headed: {type: 'boolean', default: false},
    verbose: {type: 'boolean', default: false},
    record: {type: 'string'},
  },
})

const cleanups: Cleanup[] = []

/** Runs every cleanup even when one fails, newest first. */
const runCleanups = async (): Promise<boolean> => {
  let isClean = true
  for (const cleanup of cleanups.splice(0).toReversed()) {
    try {
      await cleanup()
    } catch (error) {
      isClean = false
      console.error('Cleanup failed:', error instanceof Error ? error.message : error)
    }
  }
  return isClean
}

let cleanupRun: Promise<boolean> | undefined

/** A signal can arrive more than once, or while the run is already cleaning up. */
const cleanUp = (): Promise<boolean> => {
  cleanupRun ??= runCleanups()
  return cleanupRun
}

const report = (outcomes: CheckOutcome[]): void => {
  for (const outcome of outcomes) {
    const label = `${outcome.check.tool}: ${outcome.check.name}`
    console.log(outcome.type === 'passed' ? `  PASS  ${label}` : `  FAIL  ${label}`)
    if (outcome.type !== 'passed') {
      console.log(`        ${outcome.error.replaceAll('\n', '\n        ')}`)
    }
  }
}

const runScenario = async (scenario: Scenario, options: ScenarioContext): Promise<boolean> => {
  try {
    await scenario.run(options)
    console.log(`  PASS  ${scenario.name}`)
    return true
  } catch (error) {
    console.log(`  FAIL  ${scenario.name}`)
    console.log(`        ${error instanceof Error ? error.message : String(error)}`)
    return false
  } finally {
    await options.context.close()
  }
}

const main = async (): Promise<boolean> => {
  cleanups.push(await ensureStudio())

  const staleCount = await removeStaleFixtures()
  if (staleCount > 0) {
    console.log(`Removed ${staleCount} document(s) left by a killed run`)
  }
  const fixture = defineFixture()
  cleanups.push(fixture.remove)
  await fixture.create()

  const recording = flags.record ? createRecording(flags.record) : undefined
  const {browser, context, debuggingUrl} = await launchStudioBrowser({
    headed: flags.headed,
    videoDir: recording?.videoDir,
  })
  cleanups.push(() => browser.close())

  const page = await openDocument(context, WORKSPACE_PATH, fixture.documentId)
  await recording?.attach(page)

  const mcp = await connectMcpClient(debuggingUrl, (line) => {
    if (flags.verbose) {
      console.log(`  ${line}`)
    }
    recording?.log(line)
  })
  cleanups.push(mcp.close)

  console.log(`Browser     Chromium ${browser.version()}, native WebMCP`)
  console.log(`MCP server  ${mcp.serverName}, over stdio`)
  console.log(`Document    ${fixture.documentId}`)

  console.log(`\nChecks against ${WORKSPACE_PATH}`)
  const tools = await mcp.forPage(page.url())
  const outcomes = await runChecks(checks, {
    tools: recording ? recording.slowDown(tools) : tools,
    page,
    fixture,
  })
  report(outcomes)
  await recording?.save(page)

  console.log(`\nNegative control against ${CONTROL_WORKSPACE_PATH}: every check must fail`)
  const controlPage = await openDocument(context, CONTROL_WORKSPACE_PATH, fixture.documentId)
  const revisionBefore = (await fixture.readDraft())?._rev
  const controlTools = await mcp.forPage(controlPage.url())
  const controlOutcomes = await runChecks(checks, {
    tools: controlTools,
    page: controlPage,
    fixture,
  })
  report(controlOutcomes)
  // Read after the checks, which wait for tools to register
  const studioTools = (await controlTools.listTools())
    .map((tool) => tool.name)
    .filter((name) => name.startsWith(STUDIO_TOOL_PREFIX))
  console.log(`  ${STUDIO_TOOL_PREFIX} tools listed: ${studioTools.join(', ') || 'none'}`)

  // The MCP client finds a page by its URL, so no other page may show the same document
  await context.close()
  console.log('\nScenarios, each in a browser context of its own')
  const scenarioResults: boolean[] = []
  for (const scenario of scenarios) {
    const scenarioContext = await createStudioContext(browser)
    scenarioResults.push(await runScenario(scenario, {context: scenarioContext, mcp, fixture}))
  }

  const isControlValid =
    studioTools.length === 0 &&
    controlOutcomes.every((outcome) => outcome.type === 'not-listed') &&
    (await fixture.readDraft())?._rev === revisionBefore
  const areScenariosPassing = scenarioResults.every(Boolean)
  const isPassing = outcomes.every((outcome) => outcome.type === 'passed')
  console.log(`\nChecks: ${isPassing ? 'passed' : 'FAILED'}`)
  console.log(`Scenarios: ${areScenariosPassing ? 'passed' : 'FAILED'}`)
  console.log(
    `Negative control: ${isControlValid ? 'failed for the expected reason' : 'DID NOT FAIL AS EXPECTED'}`,
  )
  return isPassing && areScenariosPassing && isControlValid
}

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) {
  process.on(signal, () => {
    void cleanUp().then((isClean) => {
      console.log(`Interrupted. Test documents deleted: ${isClean ? 'yes' : 'NO'}`)
      process.exit(1)
    })
  })
}

const isSuccessful = await main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  return false
})
const isClean = await cleanUp()
console.log(`Test documents deleted: ${isClean ? 'yes' : 'NO'}`)
process.exitCode = isSuccessful && isClean ? 0 : 1
