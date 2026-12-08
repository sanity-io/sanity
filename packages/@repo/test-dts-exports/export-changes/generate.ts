/**
 * Writes `v6-v7-export-changes.json` and `v6-v7-export-changes.md` (`report.ts`) from this branch
 * and the committed v6 facts, `v6-surface.json`, and the runtime part of the report that `sanity`
 * publishes as `lib/export-changes.json` (`RUNTIME_EXPORT_CHANGES_PATH`):
 *
 *   pnpm --filter @repo/test-dts-exports generate:v6-v7-export-changes
 *
 * `generate:v6-v7-export-changes:refresh-v6` first rewrites `v6-surface.json` from the v6 branch
 * (fetch `BRANCH_REFS.other` in `export-rules/entries.ts`). Refresh it only in a pull request that
 * syncs the v6 branch into this one, once this branch has everything that v6 commit has: otherwise
 * a name v6 just added looks like one v7 removed.
 */
import fs from 'node:fs'

import {REPO_ROOT} from '../export-rules/check'
import {gitReader} from '../export-rules/engine'
import {BRANCH_REFS, MAJOR} from '../export-rules/entries'
import {withoutTombstoneBlocks} from '../export-rules/v6'
import {readAvailability} from './availability'
import {
  buildReport,
  RUNTIME_EXPORT_CHANGES_PATH,
  runtimeExportChanges,
  findUnexplainedRemovals,
  JSON_PATH,
  MARKDOWN_PATH,
  readNotes,
  readV6Facts,
  readV6Surface,
  readV7Facts,
  renderMarkdown,
  serializeV6Facts,
  V6_SURFACE_PATH,
  workingTreeReader,
} from './report'

if (MAJOR !== 'v7') {
  throw new Error(`The report compares v6 with v7 and runs on the v7 branch, not on ${MAJOR}.`)
}

if (process.argv.includes('--refresh-v6')) {
  fs.writeFileSync(
    V6_SURFACE_PATH,
    serializeV6Facts(readV6Facts(gitReader(REPO_ROOT, BRANCH_REFS.other))),
  )
}
const v7 = readV7Facts(withoutTombstoneBlocks(workingTreeReader()))
const report = buildReport(
  readV6Surface(),
  v7,
  {v6: BRANCH_REFS.other, v7: BRANCH_REFS.own},
  readAvailability(),
  readNotes(),
)
const unexplained = findUnexplainedRemovals(report, v7)
if (unexplained.length > 0) {
  throw new Error(
    `Explain these removals in packages/sanity/src/_exports/tombstones/manifest.json (\`reason\`, \`pr\` and a notice that says why it went and what replaces it):\n${unexplained.map((problem) => `  - ${problem}`).join('\n')}`,
  )
}
fs.writeFileSync(JSON_PATH, `${JSON.stringify(report, null, 2)}\n`)
fs.writeFileSync(MARKDOWN_PATH, renderMarkdown(report))
fs.writeFileSync(
  RUNTIME_EXPORT_CHANGES_PATH,
  `${JSON.stringify(runtimeExportChanges(report), null, 2)}\n`,
)
for (const fate of ['moved', 'removed', 'kept'] as const) {
  console.log(`${fate}: ${report.changes.filter((change) => change.fate === fate).length}`)
}
