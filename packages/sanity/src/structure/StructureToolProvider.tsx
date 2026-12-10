import {type ReactNode, useMemo, useState} from 'react'
import {usePerspective} from 'sanity'
import {StructureToolContext} from 'sanity/_singletons'

import {useConfigContextFromWorkspace} from '../core/config/useConfigContextFromWorkspace'
import {getDefaultVariant} from '../core/perspective/getDefaultVariant'
import {useDocumentStore} from '../core/store/datastores'
import {useWorkspace} from '../core/studio/workspace'
import {createStructureBuilder} from './structureBuilder/createStructureBuilder'
import {type DefaultDocumentNodeResolver} from './structureBuilder/types'
import {
  type StructureResolver,
  type StructureToolContextValue,
  type UnresolvedPaneNode,
} from './types'

/** @hidden @alpha */
export interface StructureToolProviderProps {
  structure?: StructureResolver
  defaultDocumentNode?: DefaultDocumentNodeResolver
  children: ReactNode
}

/** @internal */
export function StructureToolProvider({
  defaultDocumentNode,
  structure: resolveStructure,
  children,
}: StructureToolProviderProps): React.JSX.Element {
  const [layoutCollapsed, setLayoutCollapsed] = useState(false)
  const workspace = useWorkspace()
  const configContext = useConfigContextFromWorkspace(workspace)
  const documentStore = useDocumentStore()

  const {perspectiveStack, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)

  const S = useMemo(() => {
    return createStructureBuilder({
      defaultDocumentNode,
      workspace,
      perspectiveStack,
      selectedVariantName,
    })
  }, [defaultDocumentNode, workspace, perspectiveStack, selectedVariantName])

  const rootPaneNode = useMemo(() => {
    // TODO: unify types and remove cast
    if (resolveStructure)
      return resolveStructure(S, {
        ...configContext,
        documentStore,

        perspectiveStack,
        selectedVariantName,
      }) as UnresolvedPaneNode
    return S.defaults() as UnresolvedPaneNode
  }, [resolveStructure, S, configContext, documentStore, perspectiveStack, selectedVariantName])

  const features: StructureToolContextValue['features'] = useMemo(
    () => ({
      backButton: layoutCollapsed,
      resizablePanes: !layoutCollapsed,
      reviewChanges: !layoutCollapsed,
      splitPanes: !layoutCollapsed,
      splitViews: !layoutCollapsed,
    }),
    [layoutCollapsed],
  )

  const structureTool: StructureToolContextValue = useMemo(() => {
    return {
      features,
      layoutCollapsed,
      setLayoutCollapsed,
      rootPaneNode,
      structureContext: S.context,
    }
  }, [features, layoutCollapsed, rootPaneNode, S.context])

  return (
    <StructureToolContext.Provider value={structureTool}>{children}</StructureToolContext.Provider>
  )
}
