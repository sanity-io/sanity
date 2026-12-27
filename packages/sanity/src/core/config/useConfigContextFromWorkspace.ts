import {useMemo} from 'react'

import {type ConfigContext, type Workspace} from './types'

/**
 * Reduce a {@link Workspace} down to a {@link ConfigContext}, memoizing using `useMemo`
 *
 * @param workspace - Workspace to convert
 * @returns A config context containing only the defined properties of that interface
 * @internal
 */
export function useConfigContextFromWorkspace(workspace: Workspace): ConfigContext {
  const {projectId, dataset, schema, currentUser, getClient, i18n} = workspace
  return useMemo(() => {
    return {projectId, dataset, schema, currentUser, getClient, i18n}
  }, [projectId, dataset, schema, currentUser, getClient, i18n])
}

/**
 * Reduce a {@link Workspace} down to a {@link ConfigContext}, without memoization - use for non-react contexts
 *
 * @param workspace - Workspace to convert
 * @returns A config context containing only the defined properties of that interface
 * @internal
 */
export function getConfigContextFromWorkspace(workspace: Workspace): ConfigContext {
  const {projectId, dataset, schema, currentUser, getClient, i18n} = workspace
  return {projectId, dataset, schema, currentUser, getClient, i18n}
}
