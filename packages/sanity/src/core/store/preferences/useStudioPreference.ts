import {
  PreferenceError,
  type PreferenceKey,
  type PreferenceLevelsOf,
  type PreferenceListItemValue,
  type PreferenceListKey,
  type PreferenceValue,
  updateUserPreference,
  updateUserPreferenceListItem,
  userPreference,
  userPreferenceList,
} from '@sanity/sdk'
import {useSanityInstance} from '@sanity/sdk-react'
import {useCallback, useEffect, useMemo, useSyncExternalStore} from 'react'

import {useCurrentUser} from '../user/hooks'

/**
 * A key stored per project and nowhere else, like every key the Studio declares. Read without
 * options, such a key can only fail to resolve when the instance has no project ID, which its
 * config fixes for its lifetime.
 */
type ProjectKey<K> = K extends PreferenceKey | PreferenceListKey
  ? [PreferenceLevelsOf<K>] extends ['user@project']
    ? K
    : never
  : never

/**
 * A preference of the current user in the workspace's project, read and written through the App
 * SDK. `value` is `undefined` until it's read and while nobody has set it, so callers keep their own
 * fallback. `set(undefined)` removes the user's value. A write shows at once, and a failed one is
 * logged and rolled back.
 *
 * Pass `{refetchInterval: false}` to disable background polling (defaults to the SDK's 60-second
 * interval), or a number of milliseconds to override it.
 *
 * Unlike the SDK's own hooks this never suspends: the nearest boundary is the Studio's loading
 * screen.
 *
 * Under an App SDK instance with no project ID, like the Media Library's, the key reads as unset
 * and `set` does nothing.
 *
 * @internal
 */
export function useStudioPreference<K extends ProjectKey<PreferenceKey>>(
  key: K,
  options?: {refetchInterval?: number | false},
) {
  const {instance, userId} = usePreferenceOwner()
  const refetchInterval = options?.refetchInterval
  const state = useMemo(
    () =>
      storableOrUndefined(
        refetchInterval === undefined
          ? userPreference.getState(instance, userId, key)
          : userPreference.getState(instance, userId, key, {refetchInterval}),
      ),
    [instance, userId, key, refetchInterval],
  )
  const snapshot = useSyncExternalStore(
    state?.subscribe ?? subscribeToNothing,
    state?.getCurrent ?? getNothing,
  )
  const data = snapshot?.data
  const status = snapshot?.status ?? 'success'
  const isStorable = state !== undefined
  const set = useCallback(
    async (value: PreferenceValue<K> | undefined) => {
      if (!isStorable) return
      try {
        await updateUserPreference<PreferenceKey>(instance, {userId, key, value})
      } catch (error) {
        console.error(`Unable to store the preference "${key}"`, error)
      }
    },
    [instance, userId, key, isStorable],
  )
  // The fetcher cache holds every key's value in one type; `key` picks this one
  const value = data && !data.isDefault ? (data.value as PreferenceValue<K>) : undefined
  return {value, status, set}
}

/**
 * The current user's items for a list key, like Vision's saved queries, with every page read.
 * `set(itemId, undefined)` removes an item, and `clear()` removes them all, pages not read yet
 * included. Both resolve once `items` shows the change, and reject when a write fails. Under an
 * App SDK instance with no project ID, `items` is empty and `set` and `clear` do nothing.
 *
 * @internal
 */
export function useStudioPreferenceList<K extends ProjectKey<PreferenceListKey>>(key: K) {
  const {instance, userId} = usePreferenceOwner()
  const state = useMemo(
    () => storableOrUndefined(userPreferenceList.getState(instance, userId, key)),
    [instance, userId, key],
  )
  const snapshot = useSyncExternalStore(
    state?.subscribe ?? subscribeToNothing,
    state?.getCurrent ?? getNothing,
  )
  const pages = snapshot?.data
  const error = snapshot?.error
  const isStorable = state !== undefined
  const nextCursor = pages?.at(-1)?.nextCursor
  useEffect(() => {
    // A failed page shows on `error`
    if (nextCursor) userPreferenceList.loadMore(instance, userId, key).catch(() => {})
  }, [instance, userId, key, nextCursor])
  const set = useCallback(
    async (itemId: string, value: PreferenceListItemValue<K> | undefined) => {
      if (!isStorable) return
      const {invalidated} = await updateUserPreferenceListItem<PreferenceListKey>(instance, {
        userId,
        key,
        itemId,
        value,
      })
      await invalidated
    },
    [instance, userId, key, isStorable],
  )
  const clear = useCallback(async () => {
    if (!isStorable) return
    let all = await userPreferenceList.resolveState(instance, userId, key)
    while (all.at(-1)?.nextCursor) all = await userPreferenceList.loadMore(instance, userId, key)
    await Promise.all(all.flatMap((page) => page.data.map(({itemId}) => set(itemId, undefined))))
  }, [instance, userId, key, set, isStorable])
  const items = useMemo(
    // The fetcher cache holds every key's items in one type; `key` picks this one
    () =>
      (pages ?? []).flatMap(
        (page) => page.data as {itemId: string; value: PreferenceListItemValue<K>}[],
      ),
    [pages],
  )
  return {items, error, set, clear}
}

function usePreferenceOwner() {
  const instance = useSanityInstance()
  // The workspace is authenticated before anything below it renders
  const userId = useCurrentUser()?.id ?? ''
  return {instance, userId}
}

/**
 * The state source, or `undefined` when the instance has no project to store its key in. The SDK
 * has no way to ask that up front: reading the key throws `levelNotAllowed`, as subscribing to it
 * would. For a {@link ProjectKey} that's the only reason it can throw that code.
 */
function storableOrUndefined<T extends {getCurrent: () => unknown}>(state: T): T | undefined {
  try {
    state.getCurrent()
    return state
  } catch (error) {
    if (error instanceof PreferenceError && error.code === 'levelNotAllowed') return undefined
    throw error
  }
}

function subscribeToNothing() {
  return () => {}
}

function getNothing() {
  return undefined
}
