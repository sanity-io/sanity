import {mediaLibraryUsEnglishLocaleBundle} from '../../media-library/plugin/i18n'
import {canvasUsEnglishLocaleBundle} from '../canvas/i18n'
import {commentsUsEnglishLocaleBundle as commentsV2UsEnglishLocaleBundle} from '../comments-v2/i18n'
import {commentsUsEnglishLocaleBundle} from '../comments/i18n'
import {type LocaleResourceBundle} from '../i18n/types'
import {releasesUsEnglishLocaleBundle} from '../releases/i18n'
import {singleDocReleaseUsEnglishLocaleBundle} from '../singleDocRelease/i18n'
import {tasksUsEnglishLocaleBundle} from '../tasks/i18n'
import {getPrintableType} from '../util/getPrintableType'
import {isRecord} from '../util/isRecord'
import {variantsUsEnglishLocaleBundle} from '../variants/i18n'
import {scheduledDraftsEnabledReducer} from './configPropertyReducers'
import {flattenConfig} from './flattenConfig'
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

/**
 * Only `enabled: false` throws: tasks are on by default, so ignoring any other value leaves the
 * studio as it was, while ignoring this one would turn tasks back on.
 */
function assertNoUnstableTasks(workspace: WorkspaceOptions | SingleWorkspace): void {
  if (
    'unstable_tasks' in workspace &&
    isRecord(workspace.unstable_tasks) &&
    workspace.unstable_tasks.enabled === false
  ) {
    throw new Error('The `unstable_tasks` option has been removed. Use `tasks` instead.')
  }
}

/**
 * Throws `message` when `isRejected` matches the config of the workspace or one of its plugins.
 * The error names the plugin, since its setting is not in the studio's own config.
 */
function assertNoRemovedPluginOption(
  workspace: WorkspaceOptions | SingleWorkspace,
  isRejected: (config: PluginOptions) => boolean,
  message: string,
): void {
  const match = flattenConfig(workspace as PluginOptions, []).find(({config}) => isRejected(config))
  if (!match) return

  const setBy = match.path.length > 1 ? ` The \`${match.config.name}\` plugin sets it.` : ''
  throw new Error(`${message}${setBy}`)
}

/**
 * Only `enabled: false` and functions throw: comments are on by default, so ignoring either would
 * turn comments back on for documents that had them off.
 */
function assertNoUnstableComments(workspace: WorkspaceOptions | SingleWorkspace): void {
  assertNoRemovedPluginOption(
    workspace,
    ({document}) => {
      if (
        !document ||
        !('unstable_comments' in document) ||
        !isRecord(document.unstable_comments)
      ) {
        return false
      }
      const {enabled} = document.unstable_comments
      return enabled === false || typeof enabled === 'function'
    },
    'The `document.unstable_comments` option has been removed. Use `document.comments` instead.',
  )
}

/**
 * Only `v2: false` throws: it kept the legacy comments, and ignoring it would switch the workspace
 * to the Comments API, the default now.
 */
function assertNoBetaCommentsV2(workspace: WorkspaceOptions | SingleWorkspace): void {
  assertNoRemovedPluginOption(
    workspace,
    ({beta}) =>
      !!beta && 'comments' in beta && isRecord(beta.comments) && beta.comments.v2 === false,
    'The `beta.comments.v2` option has been removed, and Studio uses the Comments API by default. ' +
      'To keep the legacy comments, use `comments: {legacy: true}` instead.',
  )
}

/**
 * Only `enabled: false` is accepted: scheduled publishing was on by default, so any other value
 * means the workspace used a feature Studio no longer includes.
 */
function assertNoScheduledPublishing(workspace: WorkspaceOptions | SingleWorkspace): void {
  // oxlint-disable-next-line no-deprecated -- read only to reject the removed option
  const scheduledPublishing: unknown = workspace.scheduledPublishing

  if (
    scheduledPublishing !== undefined &&
    !(isRecord(scheduledPublishing) && scheduledPublishing.enabled === false)
  ) {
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
  assertNoUnstableComments(workspace)
  assertNoBetaCommentsV2(workspace)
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
