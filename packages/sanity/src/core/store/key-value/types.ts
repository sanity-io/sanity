/* oxlint-disable no-deprecated -- this module implements the deprecated key-value store */
import {type Observable} from 'rxjs'

type JsonObject = {[Key in string]: KeyValueStoreValue} & {
  [Key in string]?: KeyValueStoreValue | undefined
}
type JsonArray = KeyValueStoreValue[] | readonly KeyValueStoreValue[]
type JsonPrimitive = string | number | boolean | null

/**
 * @internal
 * @deprecated Studio v7 removes this, and there is no replacement.
 */
export type KeyValueStoreValue = JsonPrimitive | JsonObject | JsonArray

/**
 * @internal
 * @deprecated Studio v7 removes this, and there is no replacement.
 */
export interface KeyValueStore {
  getKey(key: string): Observable<KeyValueStoreValue | null>
  setKey(key: string, value: KeyValueStoreValue): Promise<KeyValueStoreValue>
}
