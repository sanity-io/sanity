import {createClient, type QueryParams} from '@sanity/client'
import {createImageUrlBuilder, type ImageUrlBuilder} from '@sanity/image-url'
import {createQueryStore, type QueryResponseInitial} from '@sanity/react-loader'
import {useEffect, useState} from 'react'

import {queryErrorMessage} from './components'
import {useDemoState} from './demoState'

// This branch's storefront opens this branch's studio. The project-wide SANITY_STUDIO_URL on
// Vercel points at another branch's studio, so the deployed build does not read it.
const studioUrl = import.meta.env.DEV
  ? (import.meta.env.SANITY_STUDIO_URL ?? 'http://localhost:3333/coffee-shop')
  : 'https://test-studio-git-preview-coffee-shop-open-beta.sanity.dev/coffee-shop'

const client = createClient({
  projectId: 'ppsg7ml5',
  dataset: 'coffee-shop',
  // Variant queries aren't served through the CDN yet — bypass it so `variant` takes effect.
  useCdn: false,
  // The `variant` query option requires the experimental API version during closed beta.
  apiVersion: 'X',
  stega: {enabled: true, studioUrl},
  // DEMO ONLY: anonymous requests can't resolve variant-scoped references during closed
  // beta (see docs/initiatives/content-variants-closed-beta-gotchas.md #5). Never ship a
  // token in a public storefront bundle — this is fine for a local-only dev demo only.
  token: import.meta.env.SANITY_VIEWER_TOKEN,
})

// `ssr: true` without a client: `useQuery` never fetches by itself and returns the `initial` it
// is given, until Live Mode connects to Presentation and the Studio takes over the queries. A
// store with a client would refetch on mount without the demo's `variant` and overwrite it.
const {useQuery, useLiveMode} = createQueryStore({client: false, ssr: true})

// Presentation loads this app either in an iframe or in a popup window it opened.
export const isInPresentation = window.self !== window.top || Boolean(window.opener)

const PENDING: QueryResponseInitial<undefined> = {data: undefined, sourceMap: undefined}

interface Loaded<T> {
  key: string
  initial: QueryResponseInitial<T>
}

interface Failed {
  key: string
  error: unknown
}

export interface CoffeeQueryState<T> {
  data: T | undefined
  loading: boolean
  error: unknown
}

/**
 * Fetches `query` with the demo's "Viewing as" variant, then hands the result to `useQuery`.
 * Outside Presentation that fetch is what renders; inside it, Live Mode replaces it with the
 * Studio's results, which follow Presentation's perspective and variant and every edit.
 */
export function useCoffeeQuery<T>(query: string, params: QueryParams): CoffeeQueryState<T> {
  const {variant, setDebugInfo} = useDemoState()
  const paramsKey = JSON.stringify(params)
  const key = `${query}::${paramsKey}::${variant}`
  const [loaded, setLoaded] = useState<Loaded<T> | undefined>(undefined)
  const [failed, setFailed] = useState<Failed | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    const requestParams: QueryParams = JSON.parse(paramsKey)
    const requestOptions = {...(variant ? {variant} : {}), stega: false}
    client
      .fetch<T>(query, requestParams, {
        ...requestOptions,
        filterResponse: false,
        resultSourceMap: true,
      })
      .then(({result, resultSourceMap}) => {
        if (cancelled) return
        setLoaded({
          key,
          initial: {data: result, sourceMap: resultSourceMap, perspective: 'published', variant},
        })
        setDebugInfo({query, params: requestParams, requestOptions, response: result})
      })
      .catch((error) => {
        if (cancelled) return
        setFailed({key, error})
        setDebugInfo({
          query,
          params: requestParams,
          requestOptions,
          response: {error: queryErrorMessage(error)},
        })
      })
    return () => {
      cancelled = true
    }
  }, [key, query, paramsKey, variant, setDebugInfo])

  const initial = loaded?.key === key ? loaded.initial : undefined
  const fetchError = failed?.key === key ? failed.error : undefined
  const live = useQuery<T | undefined>(query, params, {initial: initial ?? PENDING})

  // Without `initial` data the store reports a missing-`initial` error; that only means our own
  // fetch hasn't settled yet.
  const error = fetchError ?? (live.data === undefined ? undefined : live.error)
  return {data: live.data, loading: live.data === undefined && !fetchError, error}
}

export {client, studioUrl, useLiveMode}
export const imageBuilder: ImageUrlBuilder = createImageUrlBuilder(client)
