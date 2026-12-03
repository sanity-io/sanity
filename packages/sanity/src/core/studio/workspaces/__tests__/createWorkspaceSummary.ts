import {buildTheme} from '@sanity/ui/theme'
import {of} from 'rxjs'

import {type Workspace, type WorkspaceSummary} from '../../../config/types'

const THEME = buildTheme()

/**
 * Builds a `WorkspaceSummary` fixture for story harnesses that render under
 * `TestWrapper`: locale source and plugin options come from the
 * mock workspace, so the summary is fully typed without casts. The default
 * `auth` store is the mock workspace's own.
 */
export function createWorkspaceSummary(
  workspace: Workspace,
  overrides: Pick<WorkspaceSummary, 'name' | 'title' | 'basePath'> &
    Partial<Pick<WorkspaceSummary, 'auth' | 'projectId' | 'dataset'>>,
): WorkspaceSummary {
  return {
    type: 'workspace-summary',
    icon: null,
    customIcon: false,
    projectId: workspace.projectId,
    dataset: workspace.dataset,
    auth: workspace.auth,
    theme: THEME,
    i18n: workspace.i18n,
    i18next: workspace.__internal.i18next,
    workspace$: of(workspace),
    comments: workspace.comments,
    tasks: {enabled: false},
    scheduledDrafts: {enabled: false},
    variants: {enabled: false},
    releases: {enabled: false},
    // oxlint-disable-next-line no-deprecated -- required field on WorkspaceSummary
    __internal: {sources: []},
    ...overrides,
  }
}
