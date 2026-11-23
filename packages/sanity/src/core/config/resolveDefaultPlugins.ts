import {MEDIA_LIBRARY_NAME, mediaLibrary} from '../../media-library/plugin'
import {CANVAS_INTEGRATION_NAME, canvasIntegration} from '../canvas/canvasIntegrationPlugin'
import {comments as commentsV2} from '../comments-v2/plugin'
import {comments as commentsCurrent} from '../comments/plugin'
import {releases, RELEASES_NAME} from '../releases/plugin'
// oxlint-disable-next-line no-restricted-imports
import {SCHEDULED_PUBLISHING_NAME, scheduledPublishing} from '../scheduled-publishing/plugin'
import {schedules, SCHEDULES_NAME} from '../schedules/plugin'
import {SINGLE_DOC_RELEASE_NAME, singleDocRelease} from '../singleDocRelease/plugin'
import {tasks, TASKS_NAME} from '../tasks/plugin'
import {variants, VARIANTS_NAME} from '../variants/plugin'
import {scheduledDraftsEnabledReducer} from './configPropertyReducers'
import {flattenConfig} from './flattenConfig'
import {resolveReleaseMetadataConfig} from './releases/metadataFields'
import {systemDocuments} from './systemDocuments'
import {
  type AppsOptions,
  type DefaultPluginsWorkspaceOptions,
  type PluginOptions,
  type SingleWorkspace,
  type WorkspaceOptions,
} from './types'
import {resolveVariantMetadataConfig} from './variants/metadataFields'

const defaultPlugins = (options: DefaultPluginsOptions) => [
  variants({metadata: options.variants.metadata}),
  options.comments.v2 ? commentsV2() : commentsCurrent(),
  tasks(),
  scheduledPublishing(),
  releases({metadata: options.releases.metadata}),
  canvasIntegration(),
  mediaLibrary(),
  schedules(options),
  singleDocRelease(),
  systemDocuments(),
]

type DefaultPluginsOptions = DefaultPluginsWorkspaceOptions & {
  apps: AppsOptions
}

/**
 * The name `@sanity/scheduled-publishing` 2.x gives its plugin, the scheduled publishing that
 * moved out of Studio. The plugin's own tests pin the name.
 */
const SCHEDULED_PUBLISHING_PLUGIN_NAME = '@sanity/scheduled-publishing'

function hasScheduledPublishingPlugin(plugins: PluginOptions[]): boolean {
  return plugins.some((plugin) =>
    flattenConfig(plugin, []).some(({config}) => config.name === SCHEDULED_PUBLISHING_PLUGIN_NAME),
  )
}

export function getDefaultPlugins(options: DefaultPluginsOptions, plugins?: PluginOptions[]) {
  return defaultPlugins(options).filter((plugin) => {
    if (plugin.name === VARIANTS_NAME) {
      return options.variants.enabled
    }
    if (plugin.name === SCHEDULED_PUBLISHING_NAME) {
      // The scheduled publishing plugin is only included if other plugin is included by the user,
      // and never next to the `@sanity/scheduled-publishing` plugin, which replaces it.
      return (
        options.scheduledPublishing.enabled &&
        !!plugins?.length &&
        !hasScheduledPublishingPlugin(plugins)
      )
    }
    if (plugin.name === TASKS_NAME) {
      return options.tasks.enabled
    }
    if (plugin.name === RELEASES_NAME) {
      return options.releases.enabled
    }
    if (plugin.name === CANVAS_INTEGRATION_NAME) {
      return options.apps?.canvas?.enabled ?? false
    }
    if (plugin.name === MEDIA_LIBRARY_NAME) {
      return options.mediaLibrary?.enabled
    }
    if (plugin.name === SCHEDULES_NAME) {
      // This tool is shared between releases and single doc release plugins.
      // and it needs to be enabled if either of the plugins are enabled.
      return options.releases.enabled || options.scheduledDrafts?.enabled
    }
    if (plugin.name === SINGLE_DOC_RELEASE_NAME) {
      return options.scheduledDrafts?.enabled
    }
    return true
  })
}

export function getDefaultPluginsOptions(
  workspace: WorkspaceOptions | SingleWorkspace,
): DefaultPluginsOptions {
  return {
    comments: {
      v2: false,
      ...workspace.beta?.comments,
    },
    tasks: {
      enabled: true,
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      ...workspace.unstable_tasks,
      ...workspace.tasks,
    },
    scheduledPublishing: {
      enabled: true,
      // 25/12/2022 22:00
      inputDateTimeFormat: 'dd/MM/yyyy HH:mm',
      ...workspace.scheduledPublishing,
      // If the user has explicitly enabled scheduled publishing, we should respect that
      __internal__workspaceEnabled: workspace.scheduledPublishing?.enabled ?? false,
    },
    releases: {
      ...workspace.releases,
      enabled: workspace.releases?.enabled ?? true,
      // Reduced across the workspace's plugins, so the releases plugin adds the same metadata
      // to the schema as the resolved `Source.releases.metadata` describes
      metadata: resolveReleaseMetadataConfig(workspace as PluginOptions),
    },
    apps: {
      canvas: {
        // By default canvas app is enabled
        enabled: true,
        ...workspace.apps?.canvas,
      },
    },
    mediaLibrary: workspace?.mediaLibrary,
    scheduledDrafts: {
      ...workspace.scheduledDrafts,
      // Reduced across the workspace's plugins, like the resolved `Source.scheduledDrafts.enabled`
      // (the root's own value wins), so a plugin that turns scheduled drafts off also leaves the
      // single-doc release plugin out and the plugin never has to re-check the flag itself
      enabled: scheduledDraftsEnabledReducer({
        config: workspace as PluginOptions,
        initialValue: true,
      }),
    },
    variants: {
      enabled: false,
      ...workspace.beta?.variants,
      // Reduced across the workspace's plugins, so the variants plugin adds the same metadata to
      // the schema as the resolved `Source.beta.variants.metadata` describes
      metadata: resolveVariantMetadataConfig(workspace as PluginOptions),
    },
  }
}
