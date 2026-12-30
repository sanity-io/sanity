import {render} from '@testing-library/react'
import {type DocumentActionDescription} from 'sanity'
import {DocumentActionsStateContext} from 'sanity/_singletons'
import {describe, expect, it} from 'vitest'

import {RenderActionCollectionState, type ResolvedAction} from '../RenderActionCollectionState'

const ACTION_STATES: DocumentActionDescription[] = [
  {label: 'Publish'},
  {label: 'Duplicate', group: ['paneActions']},
]

describe('RenderActionCollectionState', () => {
  it('hands the same group states to a new render function while the action states are unchanged', () => {
    const received: ResolvedAction[][] = []
    // A new render function on every call, as an inline function in a parent's render is
    const tree = () => (
      <DocumentActionsStateContext.Provider value={ACTION_STATES}>
        <RenderActionCollectionState group="paneActions">
          {({states}) => {
            received.push(states)
            return null
          }}
        </RenderActionCollectionState>
      </DocumentActionsStateContext.Provider>
    )

    const {rerender} = render(tree())
    rerender(tree())

    expect(received).toHaveLength(2)
    expect(received[0].map((state) => state.label)).toEqual(['Duplicate'])
    expect(received[1]).toBe(received[0])
  })
})
