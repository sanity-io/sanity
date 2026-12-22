import {memo, use, useMemo} from 'react'
import {
  type DocumentActionComponent,
  type DocumentActionDescription,
  type DocumentActionGroup,
} from 'sanity'
import {DocumentActionsStateContext} from 'sanity/_singletons'

export interface ResolvedAction extends DocumentActionDescription {
  action?: DocumentActionComponent['action']
}

/** @internal */
export interface RenderActionCollectionProps {
  children: (props: {states: ResolvedAction[]}) => React.ReactNode
  group?: DocumentActionGroup
}

/** @internal */
export const RenderActionCollectionState = memo((props: RenderActionCollectionProps) => {
  const {children, group} = props
  const states = use(DocumentActionsStateContext)

  if (states === null) {
    throw new Error('DocumentActionsStateContext is not set. This should not happen.')
  }

  const filteredStates = useMemo(
    () =>
      group
        ? states.filter((state) => {
            const hookGroup = state.group || ['default']
            return hookGroup.includes(group)
          })
        : states,
    [group, states],
  )

  return children({states: filteredStates})
})
