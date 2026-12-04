import {toDashboardViews} from '@sanity/sdk/_internal'
import {type AssetSourceView, type DashboardTopics, type ValueOf} from '@sanity/sdk/dashboard'

import {getMessageBusConnection} from '../../../store/messageBus/getMessageBusConnection'
import {type FederatedAssetSourceView} from './types'

/**
 * The entries the workbench publishes on the `applications.list` state topic:
 * deployed applications, applications served by a CLI dev server, and
 * third-party installations. The SDK does not export the entry types by name,
 * so they are extracted from the topic declaration.
 */
type ApplicationsList = Extract<
  NonNullable<ValueOf<'applications.list', DashboardTopics>>,
  {ok: true}
>['value']

const MANIFEST_FILENAME = 'mf-manifest.json'
const ASSET_SOURCE_SLOT = 'asset_source'

/**
 * The stable, immutable identity (`ApplicationBase.name`) of Sanity's Media
 * Library application. Its brokered view replaces the select dialog of the
 * built-in Media Library asset source; views from any other application are
 * surfaced as additional asset sources.
 */
const MEDIA_LIBRARY_APPLICATION_NAME = 'media-library'

/** @internal */
export function isMediaLibraryView(view: FederatedAssetSourceView): boolean {
  return view.applicationName === MEDIA_LIBRARY_APPLICATION_NAME
}

/** The federation runtime loads remotes by manifest URL, not bare origin. */
function toManifestUrl(origin: string): string {
  if (origin.endsWith(MANIFEST_FILENAME)) return origin
  return new URL(MANIFEST_FILENAME, origin.endsWith('/') ? origin : `${origin}/`).href
}

function toFederatedView(view: AssetSourceView): FederatedAssetSourceView {
  const {application} = view
  // `@sanity/sdk` 3.19 returns the federation id, `<application id>/views/<name>`;
  // earlier versions return the interface record's own `views/<name>`.
  const remotePrefix = `${application.id}/`
  const moduleId = view.moduleId.startsWith(remotePrefix)
    ? view.moduleId
    : `${remotePrefix}${view.moduleId}`
  return {
    applicationId: application.id,
    applicationName: application.name,
    applicationTitle: application.title,
    name: view.name,
    title: view.title,
    interface: view,
    remote: {name: application.id, entry: toManifestUrl(view.entry)},
    // Deployed interface records carry `views/<name>`; the expose path adds
    // the component slot (`asset_source` is its only component).
    moduleId: moduleId.endsWith(`/${ASSET_SOURCE_SLOT}`)
      ? moduleId
      : `${moduleId}/${ASSET_SOURCE_SLOT}`,
  }
}

/**
 * Every `asset_source` view among the published applications, shaped by the
 * SDK's `toDashboardViews`, which `useApplications()` in `@sanity/sdk-react`
 * also builds on but which needs an SDK instance context the Studio does not have.
 *
 * An application served by a local dev server shadows deployed applications
 * and installations with the same name, so a developer running an app locally
 * gets its local views instead of (not alongside) the deployed ones.
 */
function findAssetSourceViews(entries: ApplicationsList): FederatedAssetSourceView[] {
  const localNames = new Set(
    entries.flatMap((entry) => ('type' in entry && 'local' in entry ? [entry.name] : [])),
  )
  return toDashboardViews(entries).flatMap((view) => {
    if (view.surface !== ASSET_SOURCE_SLOT) return []
    const {application} = view
    const local = application.type !== 'installation' && application.isLocal
    if (!local && localNames.has(application.name)) return []
    return [toFederatedView(view)]
  })
}

/**
 * The state of the workbench's `applications.list` topic, as read by
 * {@link discoverFederatedAssetSourceViews}:
 * - `standalone`: no message bus, the Studio is not running inside the workbench.
 * - `pending`: the workbench has not published the list yet (cold start).
 * - `failed`: the workbench published an error instead of the list.
 * - `published`: the list, mapped to its `asset_source` views.
 *
 * @internal
 */
export type FederatedAssetSourceDiscovery =
  | {status: 'standalone'}
  | {status: 'pending'}
  | {status: 'failed'}
  | {status: 'published'; views: FederatedAssetSourceView[]}

/**
 * Reads the brokered `asset_source` views synchronously off the bus's state
 * topic, because `prepareConfig` resolves asset sources once. Anything but
 * `published` must resolve to today's iframe behavior, never to a missing
 * Media Library source.
 *
 * @internal
 */
export function discoverFederatedAssetSourceViews(): FederatedAssetSourceDiscovery {
  const connection = getMessageBusConnection()
  if (!connection) return {status: 'standalone'}
  const result = connection.subscribe('applications.list').getCurrent()
  if (!result) return {status: 'pending'}
  if (!result.ok) return {status: 'failed'}
  return {status: 'published', views: findAssetSourceViews(result.value)}
}
