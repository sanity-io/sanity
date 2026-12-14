import path from 'node:path'

import {type DiffMetrics, type DiffSummary, type ShotDiff} from './run'

const escape = (value: string) =>
  value.replace(
    /[&<>"]/g,
    (char) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[char]!,
  )

const pct = (value: number | null) => (value === null ? '–' : `${value.toFixed(2)}%`)
const ssim = (value: number | null) => (value === null ? '–' : value.toFixed(4))

function metricCells(m: DiffMetrics) {
  return `<td>${m.shots}</td><td>${pct(m.pixelDiffPct)}</td><td>${ssim(m.ssim)}</td><td>${pct(m.maskedPixelDiffPct)}</td><td>${ssim(m.maskedSsim)}</td>`
}

/** A static page with relative links, so it opens straight from the store folder. */
const img = (src: string, label: string) =>
  `<a href="${src}"><img loading="lazy" src="${src}" alt="${label}"></a>`

export function renderReport({
  summary,
  diffs,
  outDir,
  current,
  reference,
}: {
  summary: DiffSummary
  diffs: ShotDiff[]
  outDir: string
  current: string
  reference: string
}): string {
  const rel = (dir: string, file: string) => escape(path.relative(outDir, path.join(dir, file)))
  const surfaceRows = Object.entries(summary.surfaces)
    .toSorted(([, a], [, b]) => (b.maskedPixelDiffPct ?? 0) - (a.maskedPixelDiffPct ?? 0))
    .map(([surface, m]) => `<tr><th>${escape(surface)}</th>${metricCells(m)}</tr>`)
    .join('\n')
  const shotRows = diffs
    .toSorted((a, b) => (b.maskedPixelDiffPct ?? -1) - (a.maskedPixelDiffPct ?? -1))
    .map((diff) => {
      if (diff.status !== 'compared') {
        return `<tr><th>${escape(diff.id)}</th><td colspan="7">${diff.status}</td></tr>`
      }
      return `<tr>
<th>${escape(diff.id)}${diff.contentDrift ? ' <span class="drift">text changed</span>' : ''}${diff.sizeMismatch ? ' <span class="drift">size</span>' : ''}</th>
<td>${pct(diff.pixelDiffPct)}</td><td>${ssim(diff.ssim)}</td><td>${pct(diff.maskedPixelDiffPct)}</td><td>${ssim(diff.maskedSsim)}</td>
<td>${img(rel(current, `${diff.id}.png`), 'current')}</td>
<td>${img(rel(reference, `${diff.id}.png`), 'reference')}</td>
<td>${img(escape(`images/${diff.id}.diff.png`), 'diff')}</td>
</tr>`
    })
    .join('\n')
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>ui-eval diff</title>
<style>
body{font:13px/1.4 system-ui,sans-serif;margin:24px;color:#222}
table{border-collapse:collapse;margin-bottom:32px}
th,td{border:1px solid #ddd;padding:4px 8px;text-align:left;vertical-align:top}
th{font-weight:500}
img{width:240px;display:block}
.drift{color:#b45309;font-size:11px}
code{background:#f4f4f4;padding:1px 4px}
</style></head><body>
<h1>Visual diff</h1>
<p>Current <code>${escape(current)}</code> against reference <code>${escape(reference)}</code>.
${summary.compared}/${summary.shots} shots compared, ${summary.contentDrift} with changed text.
Masked columns ignore the union of both pages' text boxes.</p>
<table><tr><th></th><th>shots</th><th>pixels</th><th>SSIM</th><th>pixels (text masked)</th><th>SSIM (text masked)</th></tr>
<tr><th>all shots (median)</th>${metricCells(summary.overall)}</tr>
<tr><th>surfaces (median of medians)</th>${metricCells(summary.surfaceMedian)}</tr>
</table>
<h2>Per surface (median)</h2>
<table><tr><th>surface</th><th>shots</th><th>pixels</th><th>SSIM</th><th>pixels (masked)</th><th>SSIM (masked)</th></tr>
${surfaceRows}
</table>
<h2>Shots</h2>
<table><tr><th>shot</th><th>pixels</th><th>SSIM</th><th>pixels (masked)</th><th>SSIM (masked)</th><th>current</th><th>reference</th><th>diff</th></tr>
${shotRows}
</table>
</body></html>
`
}
