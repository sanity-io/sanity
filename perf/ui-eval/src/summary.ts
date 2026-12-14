import fs from 'node:fs'
import path from 'node:path'

import {rubricInputs} from './rubric/fill'
import {type RunContext, type StepName, type StepResult, STEPS} from './steps/types'
import {formatMs, writeJson} from './util'

/** Rewrites summary.json and summary.md after every step, keeping results of steps not re-run. */
export function writeSummary(
  context: RunContext,
  steps: Partial<Record<StepName, StepResult>>,
  git: {sha: string | null; branch: string | null; dirty: boolean},
): void {
  const summary = {
    arm: context.arm,
    checkpoint: context.checkpoint,
    phases: context.phases,
    updatedAt: new Date().toISOString(),
    git,
    studioUrl: context.studioUrl,
    reference: context.referenceDir,
    referenceDist: context.referenceDist,
    filter: {
      states: context.filter.states ?? null,
      schemes: context.filter.schemes ?? null,
      viewports: context.filter.viewports ?? null,
    },
    steps,
  }
  const inputs = rubricInputs({arm: context.arm, checkpoint: context.checkpoint, steps})
  writeJson(path.join(context.outDir, 'summary.json'), {...summary, rubricInputs: inputs})

  const rows = STEPS.filter((step) => steps[step]).map((step) => {
    const result = steps[step]!
    return `| ${step} | ${result.status} | ${formatMs(result.durationMs)} | ${(result.notes[0] ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`
  })
  const details = STEPS.filter((step) => steps[step]?.notes.length).map(
    (step) =>
      `### ${step}\n\n${steps[step]!.notes.map((note) => `- ${note.replace(/\n/g, ' ')}`).join('\n')}`,
  )
  const markdown = `# ui-eval: ${context.arm} at checkpoint ${context.checkpoint}

Commit \`${git.sha ?? 'unknown'}\`${git.dirty ? ' (uncommitted changes)' : ''} on \`${git.branch ?? '?'}\`, phases ${context.phases.join(', ')}, updated ${summary.updatedAt}.
${context.referenceDir ? `Reference run: \`${context.referenceDir}\`.` : 'No reference run (absolute numbers only).'}

| step | status | time | headline |
| --- | --- | --- | --- |
${rows.join('\n')}

## Rubric inputs

| input | value |
| --- | --- |
${Object.entries(inputs)
  .filter(([key]) => key !== 'arm' && key !== 'checkpoint')
  .map(
    ([key, value]) =>
      `| ${key} | ${value === null ? '–' : typeof value === 'object' ? JSON.stringify(value) : String(value)} |`,
  )
  .join('\n')}

## Details

${details.join('\n\n')}
`
  fs.writeFileSync(path.join(context.outDir, 'summary.md'), markdown)
}
