import {type BenchDocument} from '../mock-api/types'
import {defineScenario, type StepSelector} from './types'

const EDITOR_CONTENT = '[data-testid="vision-query-editor"] .cm-content'
const EDITOR_VISIBLE: StepSelector = {css: EDITOR_CONTENT}
const PARAMS_VISIBLE: StepSelector = {css: '[data-testid="params-editor"] .cm-content'}
const RESULT_VISIBLE: StepSelector = {css: '[data-testid="vision-result"] .json-inspector'}
/** Reads Cancel while a query runs, so a click on it never cancels the previous fetch */
const FETCH_BUTTON: StepSelector = {css: '[data-testid="vision-root"] button:has-text("Fetch")'}

const AUTHOR: BenchDocument = {_id: 'bench-author-01', _type: 'author', name: 'Author 1'}

/**
 * Already signed in: navigation start → the Vision tool runs its stored query
 * on a click on Fetch (pageload mode), and the latency of repeated Fetch
 * clicks (INP mode). The query and params are seeded where the tool keeps
 * them; it never runs a stored query on load, so every load waits for the
 * click. Its style census measures the tool's page.
 */
export const visionFetch = defineScenario({
  name: 'visionFetch',
  sourceFile: 'perf/bench/scenarios/visionTool.ts',
  workspace: 'visionTool',
  path: 'vision',
  readySelector: EDITOR_CONTENT,
  fixture: () => [{...AUTHOR}],
  localStorage: (projectId) => ({
    [`sanityVision:${projectId}`]: JSON.stringify({
      query: '*[_type == $type][0]',
      params: JSON.stringify({type: 'author'}, null, 2),
    }),
  }),
  interactions: [],
  load: {
    steps: [
      {kind: 'awaitVisible', selector: EDITOR_VISIBLE, milestone: 'query editor visible'},
      {kind: 'awaitVisible', selector: PARAMS_VISIBLE},
      {kind: 'click', selector: FETCH_BUTTON},
      {kind: 'awaitVisible', selector: RESULT_VISIBLE, milestone: 'result visible after fetch'},
    ],
  },
  // Two clicks a pass: one a pass would stop at the round cap short of INP's minimum
  steps: [
    {kind: 'click', selector: FETCH_BUTTON},
    {kind: 'awaitVisible', selector: RESULT_VISIBLE},
    {kind: 'click', selector: FETCH_BUTTON},
    {kind: 'awaitVisible', selector: RESULT_VISIBLE},
  ],
})
