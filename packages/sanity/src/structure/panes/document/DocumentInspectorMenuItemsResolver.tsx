import {memo, useCallback, useEffect, useMemo, useState} from 'react'
import {type DocumentInspector, type DocumentInspectorMenuItem} from 'sanity'

import {useUnique} from '../../../core/util/useUnique'

/** The resolved menu items of the document inspectors, by inspector name. */
export type DocumentInspectorMenuItems = Partial<Record<string, DocumentInspectorMenuItem>>

interface DocumentInspectorMenuItemsResolverProps {
  documentId: string
  documentType: string
  inspectors: DocumentInspector[]
  onMenuItems: (items: DocumentInspectorMenuItems) => void
}

// The menu item in a document inspector are resolved in a React hook (`useMenuItem`).
// This means that the menu item needs to be resolved in a React component (in accordance with the rules of hooks).
// In this component, we map over the configured inspectors and render a `InspectorMenuItem` for each
// inspector that has a `useMenuItem`. The `InspectorMenuItem` will resolve the menu item in a React hook
// and call the `setMenuItem` callback with the name of the inspector and the resolved menu item.
// Finally, we call the `onMenuItems` callback with the resolved menu items.
export function DocumentInspectorMenuItemsResolver(props: DocumentInspectorMenuItemsResolverProps) {
  const {documentId, documentType, inspectors, onMenuItems} = props

  const [menuItems, setMenuItems] = useState<DocumentInspectorMenuItems>({})

  const setMenuItem = useCallback((name: string, node: DocumentInspectorMenuItem | undefined) => {
    setMenuItems((prev) => ({...prev, [name]: node}))
  }, [])

  useEffect(() => {
    onMenuItems(menuItems)
  }, [menuItems, onMenuItems])

  const InspectorMenuItems = useMemo(() => {
    return inspectors.flatMap((inspector) =>
      inspector.useMenuItem
        ? [
            [
              defineInspectorMenuItemComponent({
                documentId,
                documentType,
                name: inspector.name,
                setMenuItem,
                useMenuItem: inspector.useMenuItem,
              }),
              inspector.name,
            ] as const,
          ]
        : [],
    )
  }, [documentId, documentType, inspectors, setMenuItem])

  return (
    <>
      {InspectorMenuItems.map(([InspectorMenuItem, key]) => (
        <InspectorMenuItem key={key} />
      ))}
    </>
  )
}

function defineInspectorMenuItemComponent({
  documentId,
  documentType,
  name,
  setMenuItem,
  useMenuItem,
}: {
  documentId: string
  documentType: string
  name: string
  setMenuItem: (name: string, node: DocumentInspectorMenuItem | undefined) => void
  useMenuItem: NonNullable<DocumentInspector['useMenuItem']>
}) {
  return memo(function InspectorMenuItem() {
    const menuItem = useMenuItem({
      documentId,
      documentType,
    })
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    const node = useUnique(menuItem)

    useEffect(() => {
      setMenuItem(name, node)
    }, [node])

    // Menu items are keyed by inspector name, so remove this one when its inspector goes away
    useEffect(() => () => setMenuItem(name, undefined), [])

    return null
  })
}
