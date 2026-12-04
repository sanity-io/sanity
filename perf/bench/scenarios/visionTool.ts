import {DATASET, EXPERIMENT} from '../constants'
import {type BenchDocument} from '../mock-api/types'
import {defineScenario, type StepSelector} from './types'

const BOOKS: BenchDocument[] = Array.from({length: 12}, (_, index) => ({
  _id: `bench-book-${String(index + 1).padStart(2, '0')}`,
  _type: 'book',
  title: `Book ${index + 1}`,
  author: `Author ${(index % 4) + 1}`,
  year: 1990 + index,
}))

const QUERY = '*[_type == "book"] | order(_id asc)'

/**
 * A query URL as the Response panel shows it. Vision opens a tab for the
 * request its `vision[url]` search param names and runs it right away, so
 * the page lands on the query editor and a result without any clicks.
 */
const QUERY_URL = `https://${EXPERIMENT.projectId}.api.sanity.io/v2025-02-19/data/query/${DATASET}?${new URLSearchParams({query: QUERY, perspective: 'raw'})}`

const EDITOR_CONTENT = '[data-testid="vision-query-editor"] .cm-content'
const EDITOR_VISIBLE: StepSelector = {css: EDITOR_CONTENT}
const RESULT_VISIBLE: StepSelector = {testId: 'vision-result-json'}
/** Named Stop while a query runs, so a click on it never cancels the previous fetch */
const FETCH_BUTTON: StepSelector = {label: 'Fetch', within: 'vision-query-actions'}

const AUTHOR: BenchDocument = {_id: 'bench-author-01', _type: 'author', name: 'Author 1'}
const FETCH_TAB_ID = 'bench-fetch-tab'

/**
 * Already signed in: navigation start → the Vision tool shows a query's
 * result (pageload mode only). Its style census measures Vision's own UI:
 * the redesign, the only Vision tool from v7 on.
 */
export const visionTool = defineScenario({
  name: 'visionTool',
  sourceFile: 'perf/bench/scenarios/visionTool.ts',
  path: `vision?${new URLSearchParams({'vision[url]': QUERY_URL})}`,
  fixture: () => BOOKS.map((book) => ({...book})),
  interactions: [],
  load: {
    // The cold load stores the tab; on a warm load Vision selects it without running the query
    conditions: ['boot-cold'],
    steps: [
      {kind: 'awaitVisible', selector: EDITOR_VISIBLE, milestone: 'query editor visible'},
      {kind: 'awaitVisible', selector: RESULT_VISIBLE, milestone: 'result visible'},
    ],
  },
})

/**
 * Already signed in: navigation start → a stored Vision tab runs its query on
 * a click on Fetch (pageload mode), and the latency of repeated Fetch clicks
 * (INP mode). The tab is seeded in Vision's stored state, which it drops when
 * its version changes; a stored tab is never run on load, so every load
 * waits for the click.
 */
export const visionFetch = defineScenario({
  name: 'visionFetch',
  sourceFile: 'perf/bench/scenarios/visionTool.ts',
  workspace: 'visionTool',
  path: 'vision',
  readySelector: EDITOR_CONTENT,
  fixture: () => [...BOOKS, AUTHOR].map((doc) => ({...doc})),
  localStorage: (projectId) => ({
    [`sanityVision:state:${projectId}`]: JSON.stringify({
      version: 1,
      tabs: [
        {
          id: FETCH_TAB_ID,
          query: '*[_type == $type][0]',
          rawParams: JSON.stringify({type: 'author'}, null, 2),
        },
      ],
      activeTabId: FETCH_TAB_ID,
    }),
  }),
  interactions: [],
  load: {
    steps: [
      {kind: 'awaitVisible', selector: EDITOR_VISIBLE, milestone: 'query editor visible'},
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
