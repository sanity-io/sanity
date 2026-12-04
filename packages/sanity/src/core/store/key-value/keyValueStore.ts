import {type SanityClient} from '@sanity/client'

import {withLocalStorageSWR} from './localStorageSWR'
import {createServerKeyValueStore} from './serverKeyValueStore'

/**
 * @internal
 * @deprecated Studio v7 removes this. There is no replacement: store the values yourself. See
 * "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export function createKeyValueStore(options: {client: SanityClient}) {
  return withLocalStorageSWR(createServerKeyValueStore(options))
}
