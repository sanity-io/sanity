/**
 * Writes `v6-v7-export-changes.json`, `v6-v7-export-changes.md` and the v6 facts they were built
 * from, `v6-surface.json` (`report.ts`). Run it on the v7
 * branch after fetching the v6 branch (`BRANCH_REFS.other` in `export-rules/entries.ts`):
 *
 *   pnpm --filter @repo/test-dts-exports generate:v6-v7-export-changes
 */
import fs from 'node:fs'

import {REPO_ROOT} from '../export-rules/check'
import {gitReader} from '../export-rules/engine'
import {BRANCH_REFS, MAJOR} from '../export-rules/entries'
import {withoutTombstoneBlocks} from '../export-rules/v6'
import {
  buildReport,
  JSON_PATH,
  MARKDOWN_PATH,
  readV6Facts,
  readV7Facts,
  renderMarkdown,
  serializeV6Facts,
  V6_SURFACE_PATH,
  workingTreeReader,
} from './report'

if (MAJOR !== 'v7') {
  throw new Error(`The report compares v6 with v7 and runs on the v7 branch, not on ${MAJOR}.`)
}

const v6 = readV6Facts(gitReader(REPO_ROOT, BRANCH_REFS.other))
const report = buildReport(v6, readV7Facts(withoutTombstoneBlocks(workingTreeReader())), {
  v6: BRANCH_REFS.other,
  v7: BRANCH_REFS.own,
})
fs.writeFileSync(V6_SURFACE_PATH, serializeV6Facts(v6))
fs.writeFileSync(JSON_PATH, `${JSON.stringify(report, null, 2)}\n`)
fs.writeFileSync(MARKDOWN_PATH, renderMarkdown(report))
for (const fate of ['moved', 'removed', 'kept'] as const) {
  console.log(`${fate}: ${report.changes.filter((change) => change.fate === fate).length}`)
}
