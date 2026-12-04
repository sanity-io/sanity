/* oxlint-disable no-deprecated -- this module implements the deprecated key-value store */
import {type Observable} from 'rxjs'

type JsonObject = {[Key in string]: KeyValueStoreValue} & {
  [Key in string]?: KeyValueStoreValue | undefined
}
type JsonArray = KeyValueStoreValue[] | readonly KeyValueStoreValue[]
type JsonPrimitive = string | number | boolean | null

/**
 * @internal
 * @deprecated Studio v7 removes this. There is no replacement: store the values yourself. See
 * "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type KeyValueStoreValue = JsonPrimitive | JsonObject | JsonArray

/**
 * @internal
 * @deprecated Studio v7 removes this. There is no replacement: store the values yourself. See
 * "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export interface KeyValueStore {
  getKey(key: string): Observable<KeyValueStoreValue | null>
  setKey(key: string, value: KeyValueStoreValue): Promise<KeyValueStoreValue>
}
