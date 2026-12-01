// Fires once per active workspace, re-emitting on workspace switch. Group by
// envelope `activeWorkspace` and `activeProjectId` for per-workspace adoption;
// raw counts skew to heavy users.
import {defineEvent} from '@sanity/telemetry'
import {type SearchStrategy} from '@sanity/types'

import {flattenConfig} from '../../config/flattenConfig'
import {type Workspace, type WorkspaceOptions} from '../../config/types'
import {
  createEmptyDeprecatedConfigFlags,
  type DeprecatedConfigFlags,
  detectDeprecatedPresentationOptions,
  detectDeprecatedRawConfigOptions,
  detectDeprecatedSchemaOptions,
} from './deprecatedConfigDetection'

interface WorkspaceFeaturesObservedInfo {
  advancedVersionControlEnabled: boolean
  releasesEnabled: boolean | undefined
  releasesLimit: number | undefined
  tasksEnabled: boolean | undefined
  scheduledDraftsEnabled: boolean | undefined
  scheduledPublishingEnabled: boolean
  scheduledPublishingExplicitlyEnabled: boolean
  mediaLibraryEnabled: boolean | undefined
  canvasEnabled: boolean | undefined
  variantsEnabled: boolean | undefined
  documentGroupInventoryEnabled: boolean | undefined
  eventsApiReleasesEnabled: boolean | undefined
  announcementsEnabled: boolean | undefined
  draftsEnabled: boolean
  partialIndexingEnabled: boolean | undefined
  fileDirectUploadsEnabled: boolean
  imageDirectUploadsEnabled: boolean
  searchStrategy: SearchStrategy | undefined
}

export const WorkspaceFeaturesObserved = defineEvent<WorkspaceFeaturesObservedInfo>({
  name: 'Workspace Features Observed',
  version: 1,
  description: 'Feature flags enabled for the current workspace',
})

export const DeprecatedConfigUsageObserved = defineEvent<DeprecatedConfigFlags>({
  name: 'Deprecated Config Usage Observed',
  version: 1,
  description: 'Tracks usage of deprecated config options before v7 removal',
})

/**
 * The name `@sanity/scheduled-publishing` gives its plugin. Studio no longer includes scheduled
 * publishing, so the plugin being in the workspace's config is what enables it. The plugin's own
 * tests pin the name.
 */
const SCHEDULED_PUBLISHING_PLUGIN_NAME = '@sanity/scheduled-publishing'

function hasScheduledPublishingPlugin(workspace: Workspace): boolean {
  return flattenConfig(workspace.__internal.options, []).some(
    ({config}) => config.name === SCHEDULED_PUBLISHING_PLUGIN_NAME,
  )
}

/**
 * Projects the resolved workspace into the flat, low-cardinality feature
 * snapshot emitted by {@link WorkspaceFeaturesObserved}. Values are read
 * straight off the resolved workspace, where the config resolver has already
 * applied every default and merged plugin contributions, so this never restates
 * a default itself: changing a default upstream flows through with no change
 * here. Scheduled publishing is the exception: it is a plugin now, so it is
 * read from the workspace's plugins. The `| undefined` unions track the input `Workspace` type rather than
 * runtime behaviour: the resolver writes concrete defaults for almost all of
 * these, so `releasesLimit` (unset when no release limit is configured) is the
 * only field that is genuinely `undefined` at runtime.
 *
 * Every entry must stay a boolean, small enum, or short number; never free
 * text, identifiers, or customer values, which keeps the payload safe to send
 * and cheap to aggregate.
 */
export function collectWorkspaceFeatures(workspace: Workspace): WorkspaceFeaturesObservedInfo {
  const scheduledPublishingInstalled = hasScheduledPublishingPlugin(workspace)
  return {
    advancedVersionControlEnabled: workspace.advancedVersionControl.enabled,
    releasesEnabled: workspace.releases?.enabled,
    releasesLimit: workspace.releases?.limit,
    tasksEnabled: workspace.tasks?.enabled,
    scheduledDraftsEnabled: workspace.scheduledDrafts?.enabled,
    // Both report whether the workspace installs the scheduled publishing plugin. Installing it is
    // the explicit opt-in, so the two series keep their names and continue from v6, where
    // `scheduledPublishingEnabled` was on by default.
    scheduledPublishingEnabled: scheduledPublishingInstalled,
    scheduledPublishingExplicitlyEnabled: scheduledPublishingInstalled,
    mediaLibraryEnabled: workspace.mediaLibrary?.enabled,
    canvasEnabled: workspace.apps?.canvas?.enabled,
    variantsEnabled: workspace.beta?.variants?.enabled,
    documentGroupInventoryEnabled: workspace.beta?.documentGroupInventory?.enabled,
    eventsApiReleasesEnabled: workspace.beta?.eventsAPI?.releases,
    announcementsEnabled: workspace.announcements?.enabled,
    draftsEnabled: workspace.document.drafts.enabled,
    partialIndexingEnabled: workspace.search.unstable_partialIndexing?.enabled,
    fileDirectUploadsEnabled: workspace.form.file.directUploads,
    imageDirectUploadsEnabled: workspace.form.image.directUploads,
    searchStrategy: workspace.search.strategy,
  }
}

/**
 * Collects all deprecated config flags from the workspace.
 * Used by {@link DeprecatedConfigUsageObserved} to track usage of deprecated
 * config options before their removal in v7.
 * @internal
 */
export function collectDeprecatedConfigFlags(workspace: Workspace): DeprecatedConfigFlags {
  const flags = createEmptyDeprecatedConfigFlags()

  // The raw config is available at workspace.__internal.options
  // At runtime this includes workspace-level fields even though typed as SourceOptions
  const rawConfig = workspace.__internal.options as WorkspaceOptions

  Object.assign(flags, detectDeprecatedRawConfigOptions(rawConfig))

  Object.assign(flags, detectDeprecatedPresentationOptions(workspace.tools))

  Object.assign(flags, detectDeprecatedSchemaOptions(workspace.schema))

  return flags
}
