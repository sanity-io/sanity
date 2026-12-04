import {mediaLibraryUsEnglishLocaleBundle} from '../../media-library/plugin/i18n'
import {canvasUsEnglishLocaleBundle} from '../canvas/i18n'
import {commentsUsEnglishLocaleBundle as commentsV2UsEnglishLocaleBundle} from '../comments-v2/i18n'
import {commentsUsEnglishLocaleBundle} from '../comments/i18n'
import {type LocaleResourceBundle} from '../i18n/types'
import {releasesUsEnglishLocaleBundle} from '../releases/i18n'
import {singleDocReleaseUsEnglishLocaleBundle} from '../singleDocRelease/i18n'
import {tasksUsEnglishLocaleBundle} from '../tasks/i18n'
import {getPrintableType} from '../util/getPrintableType'
import {variantsUsEnglishLocaleBundle} from '../variants/i18n'
import {scheduledDraftsEnabledReducer} from './configPropertyReducers'
import {resolveReleaseMetadataConfig} from './releases/metadataFields'
import {
  type AppsOptions,
  type DefaultPluginsWorkspaceOptions,
  type PluginOptions,
  type SingleWorkspace,
  type WorkspaceOptions,
} from './types'
import {resolveVariantMetadataConfig} from './variants/metadataFields'

/** @internal */
export type DefaultPluginsOptions = DefaultPluginsWorkspaceOptions & {
  apps: AppsOptions
}

/**
 * The locale bundles of the default plugins, by plugin name and in the order
 * `getDefaultPlugins` adds the plugins. The login screen renders before the
 * plugins themselves load, and it translates with the i18n instance prepared
 * from these, so they must match the plugins' own `i18n.bundles`
 * (`resolveDefaultPlugins.test.ts` checks that they do).
 */
function getDefaultPluginsLocaleBundles(
  options: DefaultPluginsOptions,
): Array<{name: string; bundles: LocaleResourceBundle[]}> {
  return [
    {name: 'sanity/variants', bundles: [variantsUsEnglishLocaleBundle]},
    {
      name: 'sanity/comments',
      bundles: [
        options.comments.legacy ? commentsUsEnglishLocaleBundle : commentsV2UsEnglishLocaleBundle,
      ],
    },
    {name: 'sanity/tasks', bundles: [tasksUsEnglishLocaleBundle]},
    {name: 'sanity/releases', bundles: []},
    {name: 'sanity/canvas-integration', bundles: [canvasUsEnglishLocaleBundle]},
    {name: 'sanity/media-library', bundles: [mediaLibraryUsEnglishLocaleBundle]},
    {name: 'sanity/schedules', bundles: [releasesUsEnglishLocaleBundle]},
    {name: 'sanity/singleDocRelease', bundles: [singleDocReleaseUsEnglishLocaleBundle]},
  ]
}

/**
 * Whether `getDefaultPlugins` includes the default plugin with the given name.
 *
 * @internal
 */
export function isDefaultPluginIncluded(name: string, options: DefaultPluginsOptions): boolean {
  switch (name) {
    case 'sanity/variants':
      return options.variants.enabled
    case 'sanity/tasks':
      return options.tasks.enabled
    case 'sanity/releases':
      return !!options.releases.enabled
    case 'sanity/canvas-integration':
      return options.apps?.canvas?.enabled ?? false
    case 'sanity/media-library':
      return !!options.mediaLibrary?.enabled
    case 'sanity/schedules':
      // This tool is shared between releases and single doc release plugins.
      // and it needs to be enabled if either of the plugins are enabled.
      return !!options.releases.enabled || !!options.scheduledDrafts?.enabled
    case 'sanity/singleDocRelease':
      return !!options.scheduledDrafts?.enabled
    default:
      return true
  }
}

/**
 * Plugins carrying only the locale bundles of the default plugins that
 * `getDefaultPlugins` includes, so the i18n instance can be prepared before
 * the plugins themselves are loaded.
 *
 * @internal
 */
export function getDefaultPluginsLocalePlugins(options: DefaultPluginsOptions): PluginOptions[] {
  return getDefaultPluginsLocaleBundles(options)
    .filter(({name}) => isDefaultPluginIncluded(name, options))
    .map(({name, bundles}) => ({name, i18n: {bundles}}))
}

function resolveCommentsLegacy(workspace: WorkspaceOptions | SingleWorkspace): boolean {
  const legacy = workspace.comments?.legacy

  if (typeof legacy === 'undefined') {
    return false
  }

  if (typeof legacy === 'boolean') {
    return legacy
  }

  throw new Error(
    `Expected \`comments.legacy\` to be a boolean, but received ${getPrintableType(legacy)}`,
  )
}

function assertNoUnstableTasks(workspace: WorkspaceOptions | SingleWorkspace): void {
  if ('unstable_tasks' in workspace) {
    throw new Error('The `unstable_tasks` option has been removed. Use `tasks` instead.')
  }
}

function assertNoScheduledPublishing(workspace: WorkspaceOptions | SingleWorkspace): void {
  if ('scheduledPublishing' in workspace) {
    throw new Error(
      'The `scheduledPublishing` option has been removed, and Studio no longer includes scheduled publishing. ' +
        'To keep using it, install `@sanity/scheduled-publishing` and add `scheduledPublishing()` to `plugins`. ' +
        'Otherwise remove the option.',
    )
  }
}

/** @internal */
export function getDefaultPluginsOptions(
  workspace: WorkspaceOptions | SingleWorkspace,
): DefaultPluginsOptions {
  assertNoUnstableTasks(workspace)
  assertNoScheduledPublishing(workspace)

  return {
    comments: {
      legacy: resolveCommentsLegacy(workspace),
    },
    tasks: {
      enabled: true,
      ...workspace.tasks,
    },
    releases: {
      ...workspace.releases,
      enabled: workspace.releases?.enabled ?? true,
      // Reduced across the workspace's plugins, so the releases plugin adds the same metadata
      // to the schema as the resolved `Workspace.releases.metadata` describes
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
      // Reduced across the workspace's plugins, like the resolved `Workspace.scheduledDrafts.enabled`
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
      // the schema as the resolved `Workspace.beta.variants.metadata` describes
      metadata: resolveVariantMetadataConfig(workspace as PluginOptions),
    },
  }
}
