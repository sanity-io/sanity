import {type DatasetsResponse, isHttpError, type SanityClient} from '@sanity/client'
import type QuickLRU from 'quick-lru'

import {withoutRequestHandler} from '../../store/auth/utils/getCurrentUser'
import {checkCors, type CorsCheckCache} from '../workspaces/corsCheck'
import {classifyConfigError, isNetworkError, isRequestTimeoutError} from './classify'
import {findClosestDatasetName} from './findClosestDatasetName'

/** How long to wait for the dataset list before reporting a missing dataset without it. */
const DATASET_LIST_TIMEOUT_MS = 3_000

/** @internal */
export type DatasetListCache = QuickLRU<SanityClient, Promise<DatasetsResponse>>

/**
 * A diagnosed request failure — the reason a request the studio can't recover
 * from locally failed. Produced by {@link RequestFailureProbe} from an
 * otherwise-opaque error.
 *
 *  - `project-not-found` / `dataset-not-found` — a configuration error: the
 *    project or dataset the studio points at doesn't exist. Unrecoverable by
 *    retry; the studio takes over the screen with guidance.
 *  - `cors` — the origin isn't allowed (or can't send credentials) by the
 *    project's CORS allowlist. The studio shows the CORS-origin screen. This
 *    can begin at any time (e.g. an admin editing the allowlist in Manage),
 *    not only at boot.
 *  - `unknown` — couldn't be diagnosed (a transient network error, a timeout,
 *    a CORS-allowed origin, …). The caller falls back to its normal handling
 *    (e.g. the generic network-error dialog).
 *
 * @internal
 */
export type RequestFailureResult =
  | {type: 'project-not-found'}
  | {type: 'dataset-not-found'; suggestedDataset?: string}
  | {type: 'cors'; allowed: boolean; withCredentials: boolean}
  | {type: 'unknown'}

/**
 * Diagnoses why a request failed. Pure classifier: it inspects the error (and
 * probes `/check/cors` for opaque network failures, or lists the project's
 * datasets to suggest one for a missing dataset) and returns a
 * {@link RequestFailureResult}. It performs no side effects — the caller
 * decides what to do with the result (take over the screen, re-throw, …).
 *
 * Used in two places that must agree: the studio's request handler (for
 * requests that flow through it) and the auth store's `/users/me` probe (which
 * runs on a client with the request handler stripped, so it needs to diagnose
 * its own failures).
 *
 * @internal
 */
export type RequestFailureProbe = (err: unknown) => Promise<RequestFailureResult>

/**
 * Build a {@link RequestFailureProbe} bound to a client + the caches of its probes.
 *
 * Detection order:
 *  1. A 404 for a missing project or dataset is a config error.
 *  2. An opaque network failure (not a timeout) is probed via `/check/cors`,
 *     which can still answer where the data API can't: a missing project
 *     (`SIO-404-PNF`) or the origin's allow/credentials verdict.
 * Everything else is `unknown`.
 *
 * @internal
 */
export function createRequestFailureProbe(
  client: SanityClient,
  corsCache: CorsCheckCache,
  datasetListCache: DatasetListCache,
): RequestFailureProbe {
  return async (err) => {
    // 404 for a missing project or dataset.
    const configClassification = classifyConfigError(err)
    if (configClassification?.type === 'projectNotFound') {
      return {type: 'project-not-found'}
    }

    if (configClassification?.type === 'datasetNotFound') {
      const {dataset} = client.config()
      if (isRequestForOtherDataset(err, dataset)) return {type: 'unknown'}

      const datasets = await listDatasets(client, datasetListCache)
      // The configured dataset exists, so the config isn't the problem.
      if (datasets.some(({name}) => name === dataset)) return {type: 'unknown'}

      const candidates = datasets.filter(({addonFor}) => !addonFor).map(({name}) => name)
      return {
        type: 'dataset-not-found',
        suggestedDataset: dataset ? findClosestDatasetName(dataset, candidates) : undefined,
      }
    }

    // Opaque network/CORS failure — probe `/check/cors` to learn why. Skip
    // timeouts (the probe itself would just time out), including leftover
    // get-it v8 / Node timeout codes that `isTimeoutError` no longer matches.
    if (!isNetworkError(err) || isRequestTimeoutError(err)) {
      return {type: 'unknown'}
    }

    const cors = await checkCors(client, corsCache)
    if (cors === 'project-not-found') {
      return {type: 'project-not-found'}
    }
    // A satisfied CORS endpoint (allowed AND credentials) means CORS wasn't the
    // cause — leave it `unknown` so the caller surfaces its normal error.
    if (cors === null || (cors.allowed && cors.withCredentials)) {
      return {type: 'unknown'}
    }
    return {type: 'cors', allowed: cors.allowed, withCredentials: cors.withCredentials}
  }
}

/**
 * Whether a failed `/projects/:id/datasets/:name/…` request was for another
 * dataset than the configured one. The add-on dataset for comments and tasks is
 * read through the same client, and can be missing without anything being wrong
 * with the workspace.
 */
function isRequestForOtherDataset(err: unknown, dataset: string | undefined): boolean {
  if (!isHttpError(err)) return false
  const requestedDataset = /\/datasets\/([^/?]+)/.exec(err.response.url)?.[1]
  return requestedDataset !== undefined && requestedDataset !== dataset
}

/**
 * The datasets of the client's project, or none when they can't be listed. A
 * missing dataset fails several requests at once, so the list is shared between
 * them through `cache`. It's cached per client, as clients for the same project
 * can have different credentials.
 */
function listDatasets(client: SanityClient, cache: DatasetListCache): Promise<DatasetsResponse> {
  const cached = cache.get(client)
  if (cached) return cached

  const fetchDatasets = async () => {
    try {
      // Without the request handler, a failure here can't start another diagnosis.
      const datasets = await withoutRequestHandler(client).request<DatasetsResponse>({
        url: `/projects/${client.config().projectId}/datasets`,
        tag: 'diagnostics.datasets',
        signal: AbortSignal.timeout(DATASET_LIST_TIMEOUT_MS),
      })
      return Array.isArray(datasets) ? datasets : []
    } catch {
      return []
    }
  }
  const datasets = fetchDatasets()
  cache.set(client, datasets)
  return datasets
}

/**
 * Lets the auth store's `/users/me` probe diagnose and report the failures the
 * studio request handler would normally catch — but can't here, because the
 * probe runs on a client with that handler stripped (see `getCurrentUser`).
 *
 * - `diagnose` — the shared classifier. The client is passed per call rather
 *   than bound up front, because the auth store builds its own clients
 *   internally (so there's no single client to bind the probe to).
 * - `onRequestFailure` — reports a non-`unknown` result to the studio so it
 *   can take over the screen (CORS / missing project or dataset). Must be
 *   idempotent: the probe runs inside a retryable thunk, so a recurring
 *   failure can report the same result more than once.
 *
 * @internal
 */
export interface RequestFailureDiagnostics {
  diagnose: (err: unknown, client: SanityClient) => ReturnType<RequestFailureProbe>
  onRequestFailure: (
    result: Exclude<RequestFailureResult, {type: 'unknown'}>,
    client: SanityClient,
  ) => void
}
