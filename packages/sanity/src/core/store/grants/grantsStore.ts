import {type SanityClient} from '@sanity/client'
import {type CurrentUser, type CurrentUserAttribute, type SanityDocument} from '@sanity/types'
import {evaluate, parse} from 'groq-js'
import {defer, of} from 'rxjs'
import {refCountDelay} from 'rxjs-etc/operators'
import {distinctUntilChanged, publishReplay, switchMap} from 'rxjs/operators'

import {shallowEquals} from '../../util/shallowEquals'
import {type StoreRequestErrorHandler} from '../requestErrorHandler'
import {debugGrants$} from './debug'
import {
  type DocumentValuePermission,
  type EvaluationParams,
  type Grant,
  type GrantsStore,
  type PermissionCheckResult,
} from './types'

async function getDatasetGrants(
  client: SanityClient,
  projectId: string,
  dataset: string,
  errorHandler: StoreRequestErrorHandler | undefined,
): Promise<Grant[]> {
  // `acl` stands for access control list and returns a list of grants
  const fetchGrants = () =>
    client.request<Grant[]>({
      url: `/projects/${projectId}/datasets/${dataset}/acl`,
      tag: 'acl.get',
    })

  // Every permission check depends on this read, so there is no local
  // recovery if it fails — delegate failures to the error handler when one
  // is provided. Retryable: it's an idempotent GET, safe to re-run.
  return errorHandler ? errorHandler.attempt(fetchGrants, {retryable: true}) : fetchGrants()
}

const USER_ATTRIBUTES_PARAM = '__sanityUserAttributes'

function getParams(userId: string | null): EvaluationParams {
  const params: EvaluationParams = {}

  if (userId !== null) {
    params.identity = userId
  }

  return params
}

function userAttributesToObject(
  attributes: CurrentUserAttribute[] | undefined,
): Record<string, CurrentUserAttribute['value']> {
  const result: Record<string, CurrentUserAttribute['value']> = {}
  if (!attributes) {
    return result
  }
  for (const attribute of attributes) {
    result[attribute.key] = attribute.value
  }
  return result
}

function rewriteUserAttributesCalls(filter: string): string {
  // groq-js parses user::attributes() but throws "not implemented" when evaluating it.
  return filter.replaceAll('user::attributes()', `$${USER_ATTRIBUTES_PARAM}`)
}

const PARSED_FILTERS_MEMO = new Map()
async function matchesFilter(
  userId: string | null,
  filter: string,
  document: SanityDocument,
  userAttributes?: CurrentUserAttribute[],
) {
  const evaluableFilter = rewriteUserAttributesCalls(filter)
  if (!PARSED_FILTERS_MEMO.has(evaluableFilter)) {
    // note: it might be tempting to also memoize the result of the evaluation here,
    // Currently these filters are typically evaluated whenever a document change, which means they will be evaluated
    // quite frequently with different versions of the document. There might be some gains in finding out which subset of document
    // properties to use as key (e.g. by looking at the parsed filter and see what properties the filter cares about)
    // But as always, it's worth considering if the complexity/memory usage is worth the potential perf gain…
    PARSED_FILTERS_MEMO.set(evaluableFilter, parse(`*[${evaluableFilter}]`))
  }
  const parsed = PARSED_FILTERS_MEMO.get(evaluableFilter)

  const evalParams = getParams(userId)
  const {identity} = evalParams
  const params: Record<string, unknown> = {
    ...evalParams,
    [USER_ATTRIBUTES_PARAM]: userAttributesToObject(userAttributes),
  }
  const data = await (await evaluate(parsed, {dataset: [document], identity, params})).get()
  return data?.length === 1
}

interface GrantsStoreOptionsCurrentUser {
  client: SanityClient
  /**
   * Optional handler for failures of requests made by the store. When
   * omitted, request failures propagate to the permission streams.
   */
  errorHandler?: StoreRequestErrorHandler
  /**
   * @deprecated The `currentUser` option is deprecated. Use `userId` instead.
   */
  currentUser: CurrentUser | null
  userAttributes?: CurrentUserAttribute[]
}

interface GrantsStoreOptionsUserId {
  client: SanityClient
  /**
   * Optional handler for failures of requests made by the store. When
   * omitted, request failures propagate to the permission streams.
   */
  errorHandler?: StoreRequestErrorHandler
  userId: string | null
  userAttributes?: CurrentUserAttribute[]
}

/** @internal */
export type GrantsStoreOptions = GrantsStoreOptionsCurrentUser | GrantsStoreOptionsUserId

/** @internal */
export function createGrantsStore(opts: GrantsStoreOptions): GrantsStore {
  const {client, errorHandler} = opts
  const versionedClient = client.withConfig({apiVersion: '2021-06-07'})
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const userId = 'userId' in opts ? opts.userId : opts?.currentUser?.id || null
  const userAttributes = opts.userAttributes

  const datasetGrants$ = defer(() => of(versionedClient.config())).pipe(
    switchMap(({projectId, dataset}) => {
      if (!projectId || !dataset) {
        throw new Error('Missing projectId or dataset')
      }
      return getDatasetGrants(versionedClient, projectId, dataset, errorHandler)
    }),
  )

  const currentUserDatasetGrants = debugGrants$.pipe(
    switchMap((debugGrants) => (debugGrants ? of(debugGrants) : datasetGrants$)),
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    publishReplay(1),
    refCountDelay(1000),
  )

  return {
    checkDocumentPermission(permission: DocumentValuePermission, document: SanityDocument) {
      return currentUserDatasetGrants.pipe(
        switchMap((grants) =>
          grantsPermissionOn(userId, grants, permission, document, userAttributes),
        ),
        distinctUntilChanged(shallowEquals),
      )
    },
  }
}

/**
 * @internal
 * Takes a grants object, a permission and a document
 * checks whether the permission is granted for the given document
 */
export async function grantsPermissionOn(
  userId: string | null,
  grants: Grant[],
  permission: DocumentValuePermission,
  document: SanityDocument | null,
  userAttributes?: CurrentUserAttribute[],
): Promise<PermissionCheckResult> {
  if (!document) {
    // we say it's granted if null due to initial states
    return {granted: true, reason: 'Null document, nothing to check'}
  }

  if (!grants.length) {
    return {granted: false, reason: 'No document grants'}
  }

  const matchingGrants: Grant[] = []

  for (const grant of grants) {
    if (await matchesFilter(userId, grant.filter, document, userAttributes)) {
      matchingGrants.push(grant)
    }
  }

  const foundMatch = matchingGrants.some((grant) => grant.permissions.some((p) => p === permission))

  return {
    granted: foundMatch,
    reason: foundMatch ? `Matching grant` : `No matching grants found`,
  }
}
