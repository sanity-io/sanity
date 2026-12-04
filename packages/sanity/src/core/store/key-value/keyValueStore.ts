import {type SanityClient} from '@sanity/client'

import {withLocalStorageSWR} from './localStorageSWR'
import {createServerKeyValueStore} from './serverKeyValueStore'

/**
 * @internal
 * @deprecated Studio v7 removes this, and there is no replacement.
 */
export function createKeyValueStore(options: {client: SanityClient}) {
  return withLocalStorageSWR(createServerKeyValueStore(options))
}
