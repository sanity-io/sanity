import {defineType} from '@sanity/types'
import {act, render, screen} from '@testing-library/react'
import {useEffect, useSyncExternalStore} from 'react'
import {createRoot, type Root} from 'react-dom/client'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {defineDocumentFieldAction} from '../../../../config/document/fieldActions/define'
import {createSchema} from '../../../../schema/createSchema'
import {FieldActionNodes} from '../FieldActionNodes'

const EMPTY_PATH: never[] = []

const schemaType = createSchema({
  name: 'test',
  types: [
    defineType({
      name: 'page',
      type: 'document',
      fields: [{name: 'title', type: 'string'}],
    }),
  ],
}).get('page')!

// Stands in for studio state a field action reads through a hook
let tick = 0
const listeners = new Set<() => void>()
const tickStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  getSnapshot: () => tick,
  bump: () => {
    tick++
    for (const listener of listeners) listener()
  },
}

// Written the way a field action in a studio config or a plugin is written: every render returns
// a new node with a new `onAction` function
const unmemoizedAction = defineDocumentFieldAction({
  name: 'test/unmemoized',
  useAction({documentId}) {
    const count = useSyncExternalStore(tickStore.subscribe, tickStore.getSnapshot)
    return {
      type: 'action',
      title: `Open ${documentId} ${count}`,
      onAction() {
        tickStore.getSnapshot()
      },
    }
  },
})

const hiddenAction = defineDocumentFieldAction({
  name: 'test/hidden',
  useAction() {
    return {type: 'action', title: 'Hidden', hidden: true, onAction: () => undefined}
  },
})

const ACTIONS = [unmemoizedAction, hiddenAction]

function Titles(props: {actions: typeof ACTIONS; documentId: string}) {
  return (
    <FieldActionNodes
      actions={props.actions}
      documentId={props.documentId}
      documentType="page"
      path={EMPTY_PATH}
      schemaType={schemaType}
    >
      {(nodes) => (
        <ul>
          {nodes.map((node) => (
            <li key={'title' in node ? node.title : node.type}>
              {'title' in node ? node.title : node.type}
            </li>
          ))}
        </ul>
      )}
    </FieldActionNodes>
  )
}

describe('FieldActionNodes', () => {
  it('renders the visible actions on the first render, and follows them when they change', () => {
    render(<Titles actions={ACTIONS} documentId="page-1" />)
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      `Open page-1 ${tick}`,
    ])

    expect(() => act(() => tickStore.bump())).not.toThrow()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      `Open page-1 ${tick}`,
    ])
  })
})

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

// Every emission renders one more field, the way a plugin that seeds a default value into each
// empty array field adds one field's item per patch
const FIELD_COUNT = 80
const FIELD_PATHS = Array.from({length: FIELD_COUNT}, (_, index) => [`field${index}`])
let fieldCount = 1
const fieldCountListeners = new Set<() => void>()
const fieldCountStore = {
  subscribe: (listener: () => void) => {
    fieldCountListeners.add(listener)
    return () => fieldCountListeners.delete(listener)
  },
  getSnapshot: () => fieldCount,
  set: (count: number) => {
    fieldCount = count
    for (const listener of fieldCountListeners) listener()
  },
}
let uncaughtErrors: unknown[] = []

function SeededField(props: {index: number}) {
  const {index} = props

  useEffect(() => {
    if (index + 1 >= FIELD_COUNT) return
    queueMicrotask(() => {
      // React throws from whichever update crosses the limit, which can be this one
      try {
        fieldCountStore.set(index + 2)
      } catch (error) {
        uncaughtErrors.push(error)
      }
    })
  }, [index])

  return (
    <FieldActionNodes
      actions={ACTIONS}
      documentId="page-1"
      documentType="page"
      path={FIELD_PATHS[index]}
      schemaType={schemaType}
    >
      {(nodes) => <span>{nodes.length}</span>}
    </FieldActionNodes>
  )
}

function SeededFields() {
  const count = useSyncExternalStore(fieldCountStore.subscribe, fieldCountStore.getSnapshot)
  return Array.from({length: count}, (_, index) => <SeededField key={index} index={index} />)
}

/** Uses a raw root because `act` flushes each update on its own and hides the commit chain. */
describe('FieldActionNodes in a chain of fields', () => {
  let container: HTMLElement
  let root: Root
  let previousActEnvironment: boolean | undefined

  beforeEach(() => {
    fieldCount = 1
    uncaughtErrors = []
    previousActEnvironment = globalThis.IS_REACT_ACT_ENVIRONMENT
    globalThis.IS_REACT_ACT_ENVIRONMENT = false
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container, {onUncaughtError: (error) => uncaughtErrors.push(error)})
  })

  afterEach(() => {
    root.unmount()
    container.remove()
    globalThis.IS_REACT_ACT_ENVIRONMENT = previousActEnvironment
  })

  it('does not exceed the maximum update depth when fields with actions mount one after another', async () => {
    root.render(<SeededFields />)

    await vi.waitFor(() => {
      expect(uncaughtErrors.length > 0 || fieldCount === FIELD_COUNT).toBe(true)
    })
    await new Promise((resolve) => setTimeout(resolve, 100))

    expect(uncaughtErrors).toEqual([])
    expect(fieldCount).toBe(FIELD_COUNT)
  })
})
