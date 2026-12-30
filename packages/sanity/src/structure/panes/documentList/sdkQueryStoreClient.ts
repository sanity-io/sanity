import {type ClientPerspective, type SanityClient} from '@sanity/client'
import {getQueryState, type SanityInstance} from '@sanity/sdk'
import {filter, type Observable} from 'rxjs'

/**
 * PROTOTYPE path A. A stand-in for the `SanityClient` that `createSearch` and the type-name
 * lookup use: every `observable.fetch` reads from the SDK query store instead of the client. The
 * returned observable does not complete: it emits again each time the query store refetches.
 * Only the calls those code paths make are implemented. `withConfig` returns the same stand-in,
 * so the pane `apiVersion` and the variant `apiVersion` are ignored: the query store always uses
 * its own API version.
 */
export function createSdkQueryStoreClient(
  client: SanityClient,
  instance: SanityInstance,
): SanityClient {
  const fetch = <T>(
    query: string,
    params?: Record<string, unknown>,
    options?: {tag?: string; perspective?: ClientPerspective},
  ): Observable<T> =>
    getQueryState<T>(instance, {
      query,
      params,
      perspective: options?.perspective,
      tag: options?.tag,
    }).observable.pipe(filter((value): value is T => value !== undefined))

  const stand: Partial<SanityClient> = {
    config: client.config.bind(client),
    observable: {fetch} as unknown as SanityClient['observable'],
    withConfig: () => stand as SanityClient,
  }
  return stand as SanityClient
}
