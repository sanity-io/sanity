import {defineField, defineType, type ObjectSchemaType} from '@sanity/types'
import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {createSchema} from '../../../../schema/createSchema'
import {type BlockAnnotationProps, type BlockProps} from '../../../types/blockProps'
import {
  SelectedAnnotationsProvider,
  useSelectedAnnotations,
} from '../contexts/SelectedAnnotationsContext'
import {DefaultAnnotationComponent} from './Annotation'
import {DefaultBlockObjectComponent} from './BlockObject'
import {DefaultInlineObjectComponent} from './InlineObject'

const testSchema = createSchema({
  name: 'test',
  types: [
    defineType({
      name: 'footnote',
      type: 'object',
      title: 'Footnote',
      fields: [defineField({name: 'note', type: 'string'})],
    }),
  ],
})

const footnoteSchemaType = testSchema.get('footnote') as ObjectSchemaType

const createAnnotationProps = (
  overrides: Partial<BlockAnnotationProps> = {},
): BlockAnnotationProps => ({
  __unstable_floatingBoundary: null,
  __unstable_referenceBoundary: null,
  __unstable_referenceElement: null,
  changed: false,
  children: null,
  focused: false,
  // oxlint-disable-next-line no-deprecated -- required by BlockAnnotationProps
  markers: [],
  onClose: vi.fn(),
  onOpen: vi.fn(),
  onPathFocus: vi.fn(),
  onRemove: vi.fn(),
  open: false,
  parentSchemaType: footnoteSchemaType,
  path: [{_key: 'ann-1'}],
  presence: [],
  readOnly: false,
  renderDefault: DefaultAnnotationComponent,
  renderField: vi.fn(),
  renderInput: vi.fn(),
  renderItem: vi.fn(),
  renderPreview: vi.fn(() => <span />),
  schemaType: footnoteSchemaType,
  selected: true,
  textElement: <span>annotated text</span>,
  validation: [],
  value: {_type: 'footnote', _key: 'ann-1'},
  ...overrides,
})

function SelectedAnnotationsReadout() {
  const {annotations} = useSelectedAnnotations()
  return (
    <output data-testid="selected-annotations">
      {annotations.map((entry) => entry.key).join(',')}
    </output>
  )
}

/**
 * Compiled by React Compiler via `vitest.config.mts`: the compiler memoizes
 * `props.renderDefault(props)` keyed on `props` and skips calling it on
 * re-renders where `props` did not change.
 */
function CompilerMemoizedAnnotation(props: BlockAnnotationProps) {
  const [renders, setRenders] = useState(0)
  return (
    <span data-testid="custom-annotation">
      {props.renderDefault(props)}
      <sup>[n]</sup>
      <button type="button" onClick={() => setRenders((n) => n + 1)}>
        rerender-{renders}
      </button>
    </span>
  )
}

function CompilerMemoizedBlock(props: BlockProps) {
  const [renders, setRenders] = useState(0)
  return (
    <div data-testid="custom-block">
      {props.renderDefault(props)}
      <button type="button" onClick={() => setRenders((n) => n + 1)}>
        rerender-{renders}
      </button>
    </div>
  )
}

const createBlockProps = (renderPreview: BlockProps['renderPreview']): BlockProps =>
  ({
    __unstable_floatingBoundary: null,
    __unstable_referenceBoundary: null,
    __unstable_referenceElement: null,
    changed: true,
    children: null,
    focused: false,
    markers: [],
    onClose: vi.fn(),
    onOpen: vi.fn(),
    onPathFocus: vi.fn(),
    onRemove: vi.fn(),
    open: false,
    parentSchemaType: {name: 'block', jsonType: 'object', fields: []},
    path: [{_key: 'block-key'}],
    presence: [],
    readOnly: false,
    renderDefault: () => <></>,
    renderField: vi.fn(),
    renderInput: vi.fn(),
    renderItem: vi.fn(),
    renderPreview,
    schemaType: {name: 'testObject', jsonType: 'object', fields: []},
    selected: false,
    validation: [],
    value: {_type: 'testObject', _key: 'block-key'},
  }) as unknown as BlockProps

describe('PTE default object components', () => {
  it('forwards `changed` to renderPreview for block objects', async () => {
    const renderPreview = vi.fn(() => <div data-testid="preview" />)
    const wrapper = await createTestProvider()

    render(<DefaultBlockObjectComponent {...createBlockProps(renderPreview)} />, {wrapper})

    expect(renderPreview).toHaveBeenCalledWith(expect.objectContaining({changed: true}))
  })

  it('forwards `changed` to renderPreview for inline objects', async () => {
    const renderPreview = vi.fn(() => <span data-testid="preview" />)
    const wrapper = await createTestProvider()

    render(<DefaultInlineObjectComponent {...createBlockProps(renderPreview)} />, {wrapper})

    expect(renderPreview).toHaveBeenCalledWith(expect.objectContaining({changed: true}))
  })

  it('keeps annotation hooks and selection registration stable when a custom component memoizes renderDefault(props)', async () => {
    const user = userEvent.setup()
    const Wrapper = await createTestProvider()
    const renderDefault = vi.fn(DefaultAnnotationComponent)
    const props = createAnnotationProps({selected: true, open: false, renderDefault})

    const {rerender} = render(
      <Wrapper>
        <SelectedAnnotationsProvider>
          <CompilerMemoizedAnnotation {...props} />
          <SelectedAnnotationsReadout />
        </SelectedAnnotationsProvider>
      </Wrapper>,
    )

    expect(renderDefault).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('selected-annotations').textContent).toBe('ann-1')

    // Re-render the custom component with the exact same `props` reference so React Compiler
    // serves the cached result and skips calling `props.renderDefault(props)`.
    await user.click(screen.getByRole('button', {name: 'rerender-0'}))

    expect(renderDefault).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', {name: 'rerender-1'})).toBeTruthy()
    expect(screen.getByTestId('selected-annotations').textContent).toBe('ann-1')

    // Deselecting should cleanly unregister the annotation with no stale entries left behind.
    rerender(
      <Wrapper>
        <SelectedAnnotationsProvider>
          <CompilerMemoizedAnnotation {...createAnnotationProps({selected: false, open: false})} />
          <SelectedAnnotationsReadout />
        </SelectedAnnotationsProvider>
      </Wrapper>,
    )

    expect(screen.getByTestId('selected-annotations').textContent).toBe('')
  })

  it('keeps block object hooks stable when a custom component memoizes renderDefault(props)', async () => {
    const user = userEvent.setup()
    const renderPreview = vi.fn(() => <div data-testid="preview" />)
    const renderDefault = vi.fn(DefaultBlockObjectComponent)
    const wrapper = await createTestProvider()
    const props: BlockProps = {
      ...createBlockProps(renderPreview),
      renderDefault,
    }

    render(<CompilerMemoizedBlock {...props} />, {wrapper})
    expect(renderDefault).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', {name: 'rerender-0'}))

    expect(renderDefault).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', {name: 'rerender-1'})).toBeTruthy()
  })

  it('keeps inline object hooks stable when a custom component memoizes renderDefault(props)', async () => {
    const user = userEvent.setup()
    const renderPreview = vi.fn(() => <span data-testid="preview" />)
    const renderDefault = vi.fn(DefaultInlineObjectComponent)
    const wrapper = await createTestProvider()
    const props: BlockProps = {
      ...createBlockProps(renderPreview),
      renderDefault,
    }

    render(<CompilerMemoizedBlock {...props} />, {wrapper})
    expect(renderDefault).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', {name: 'rerender-0'}))

    expect(renderDefault).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', {name: 'rerender-1'})).toBeTruthy()
  })
})
