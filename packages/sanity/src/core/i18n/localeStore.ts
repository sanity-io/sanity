import {supportsLocalStorage} from '../util/supportsLocalStorage'

/**
 * @todo Rework to use settings store
 */

const LOCAL_STORAGE_PREFIX = 'sanity-locale'

/**
 * Get the users' preferred locale, if any
 *
 * @param projectId - Project ID to segment on
 * @param workspaceName - Workspace name to segment on
 * @returns Locale identifier, or `undefined`
 * @internal
 * @hidden
 */
export function getPreferredLocale(projectId: string, workspaceName: string): string | undefined {
  if (!supportsLocalStorage) {
    return undefined
  }
  const locale = localStorage.getItem(getItemKey(projectId, workspaceName))
  return locale ?? undefined
}

/**
 * Store the users' preferred locale
 *
 * @param projectId - Project ID to segment on
 * @param workspaceName - Workspace name to segment on
 * @param locale - Locale to store
 * @returns
 * @internal
 * @hidden
 */
export function storePreferredLocale(
  projectId: string,
  workspaceName: string,
  locale: string,
): void {
  if (!supportsLocalStorage) {
    return
  }
  localStorage.setItem(getItemKey(projectId, workspaceName), locale)
}

/**
 * Get the key used to store the setting in localStorage
 *
 * @param projectId - Project ID to segment on
 * @param workspaceName - Workspace name to segment on
 * @returns Storage key
 * @internal
 */
function getItemKey(projectId: string, workspaceName: string) {
  return [LOCAL_STORAGE_PREFIX, projectId, workspaceName].join(':')
}
