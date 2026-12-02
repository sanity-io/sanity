import {defineScenario} from './types'

/**
 * The Vision tool open on its own workspace (studio/schemas/visionTool.ts):
 * the classic query UI with an empty query editor, params editor, result pane
 * and saved queries, so the settle run and its style census measure the
 * tool's page. Requires the customization build.
 */
export const visionTool = defineScenario({
  name: 'visionTool',
  sourceFile: 'perf/bench/scenarios/visionTool.ts',
  workspace: 'visionTool',
  path: 'vision',
  readySelector: '[data-testid="vision-query-editor"]',
  requiresCustomizations: true,
  interactions: [],
})
