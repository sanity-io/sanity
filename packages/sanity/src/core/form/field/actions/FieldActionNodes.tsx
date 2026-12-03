import {type Path, type SchemaType} from '@sanity/types'
import {type ComponentType, type ReactNode, useState} from 'react'

import {
  type DocumentFieldAction,
  type DocumentFieldActionNode,
} from '../../../config/document/fieldActions/types'
import {EMPTY_ARRAY} from '../../../util/empty'
import {filterActions} from './helpers'

interface FieldActionNodesProps {
  actions: DocumentFieldAction[] | undefined
  documentId: string
  documentType: string
  path: Path
  schemaType: SchemaType
  children: (nodes: DocumentFieldActionNode[]) => ReactNode
}

interface FieldActionNodeProps {
  components: FieldActionNodeComponent[]
  documentId: string
  documentType: string
  index: number
  nodes: DocumentFieldActionNode[]
  path: Path
  render: (nodes: DocumentFieldActionNode[]) => ReactNode
  schemaType: SchemaType
}

type FieldActionNodeComponent = ComponentType<FieldActionNodeProps>

/**
 * Resolves the actions of a field while the field renders, and renders `children` with them, so
 * the field has its actions on its first commit.
 *
 * Each field action is a hook, so each one runs in a component of its own: the first action's
 * component calls its hook and renders the next action's component with the nodes so far, and the
 * last one renders `children`. Nothing is published through state, so fields mounting one after
 * another add no commits of their own.
 *
 * The field renders inside the last action's component, so a field keeps the actions it mounted
 * with: a different list would change the components above it and remount it. A changed list
 * applies the next time the field mounts.
 *
 * @internal
 */
export function FieldActionNodes(props: FieldActionNodesProps) {
  const {actions = EMPTY_ARRAY, children, documentId, documentType, path, schemaType} = props
  const [components] = useState(() => actions.map(getFieldActionNodeComponent))

  if (components.length === 0) return children(EMPTY_ARRAY)

  const [FirstAction] = components
  return (
    <FirstAction
      components={components}
      documentId={documentId}
      documentType={documentType}
      index={0}
      nodes={EMPTY_ARRAY}
      path={path}
      render={children}
      schemaType={schemaType}
    />
  )
}

// One component type per action, so a different action never runs in another action's component
// and an action keeps its hook state when the array that lists it is rebuilt
const componentsByAction = new WeakMap<DocumentFieldAction, FieldActionNodeComponent>()

function getFieldActionNodeComponent(action: DocumentFieldAction): FieldActionNodeComponent {
  const existing = componentsByAction.get(action)
  if (existing) return existing

  const {useAction} = action
  function FieldActionNode(props: FieldActionNodeProps) {
    const {components, documentId, documentType, index, nodes, path, render, schemaType} = props
    const node = useAction({documentId, documentType, path, schemaType})
    const resolved = [...nodes, node]
    const NextAction = components[index + 1]

    if (!NextAction) return render(filterActions(resolved))

    return (
      <NextAction
        components={components}
        documentId={documentId}
        documentType={documentType}
        index={index + 1}
        nodes={resolved}
        path={path}
        render={render}
        schemaType={schemaType}
      />
    )
  }
  componentsByAction.set(action, FieldActionNode)
  return FieldActionNode
}
