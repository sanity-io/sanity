import {type ObjectSchemaType} from '@sanity/types'
import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type ComponentType, useMemo, useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {type BlockAnnotationProps} from '../../../types/blockProps'
import {
  SelectedAnnotationsProvider,
  useSelectedAnnotations,
} from '../contexts/SelectedAnnotationsContext'
import {Annotation} from './Annotation'

vi.mock('@portabletext/editor', () => ({
  PortableTextEditor: {
    blur: vi.fn(),
    focus: vi.fn(),
    removeAnnotation: vi.fn(),
  },
  usePortableTextEditor: () => ({}),
}))

vi.mock('../../../useFormBuilder', () => ({
  useFormBuilder: () => ({__internal: {components: {}}}),
}))

vi.mock('../../../studio/contexts/Presence', () => ({
  useChildPresence: () => [],
}))

vi.mock('../contexts/PortableTextMemberSchemaTypes', () => ({
  usePortableTextMemberSchemaTypes: () => ({
    block: {name: 'block', jsonType: 'object', fields: []},
  }),
}))

vi.mock('../hooks/usePortableTextMembers', () => ({
  usePortableTextMemberItem: () => undefined,
}))

vi.mock('../hooks/usePortableTextMarkers', () => ({
  usePortableTextMarkers: () => [],
}))

/**
 * Mirrors React Compiler's memoization of `props.renderDefault(props)` keyed on `props`:
 * when local state triggers a re-render with the same `props` reference, the cached result
 * is reused without re-invoking `props.renderDefault(props)`.
 */
function MemoizedCustomAnnotation(props: BlockAnnotationProps) {
  const [tick, setTick] = useState(0)
  const defaultElement = useMemo(() => props.renderDefault(props), [props])

  return (
    <span data-testid="custom-annotation">
      {defaultElement}
      <button data-testid="rerender-annotation" onClick={() => setTick((n) => n + 1)} type="button">
        {tick}
      </button>
    </span>
  )
}

function SelectedAnnotationsProbe() {
  const {annotations} = useSelectedAnnotations()
  return (
    <div data-testid="selected-annotations">{annotations.map((entry) => entry.key).join(',')}</div>
  )
}

function createAnnotationSchemaType(
  annotationComponent?: ComponentType<BlockAnnotationProps>,
): ObjectSchemaType {
  return {
    name: 'footnote',
    title: 'Footnote',
    jsonType: 'object',
    fields: [],
    components: annotationComponent ? {annotation: annotationComponent} : undefined,
  } as ObjectSchemaType
}

describe('Annotation renderDefault under React Compiler memoization', () => {
  it('keeps hooks isolated and selected annotation registration intact when renderDefault(props) is memoized', async () => {
    const user = userEvent.setup()
    const TestProvider = await createTestProvider()
    const schemaType = createAnnotationSchemaType(MemoizedCustomAnnotation)
    const noop = vi.fn()
    const renderCallback = () => <></>

    const baseProps = {
      editorNodeFocused: false,
      floatingBoundary: null,
      focused: false,
      onItemClose: noop,
      onItemOpen: noop,
      onPathFocus: noop,
      path: [{_key: 'block-1'}, 'children', {_key: 'span-1'}],
      referenceBoundary: null,
      renderField: renderCallback,
      renderInput: renderCallback,
      renderItem: renderCallback,
      renderPreview: renderCallback,
      schemaType,
      setElementRef: noop,
      value: {_key: 'ann-1', _type: 'footnote'},
    }

    const {rerender} = render(
      <TestProvider>
        <SelectedAnnotationsProvider>
          <Annotation {...baseProps} selected>
            <span>annotated text</span>
          </Annotation>
          <SelectedAnnotationsProbe />
        </SelectedAnnotationsProvider>
      </TestProvider>,
    )

    expect(screen.getByTestId('custom-annotation')).toBeInTheDocument()
    expect(screen.getByTestId('selected-annotations')).toHaveTextContent('ann-1')

    await user.click(screen.getByTestId('rerender-annotation'))

    expect(screen.getByTestId('rerender-annotation')).toHaveTextContent('1')
    expect(screen.getByTestId('selected-annotations')).toHaveTextContent('ann-1')

    rerender(
      <TestProvider>
        <SelectedAnnotationsProvider>
          <Annotation {...baseProps} selected={false}>
            <span>annotated text</span>
          </Annotation>
          <SelectedAnnotationsProbe />
        </SelectedAnnotationsProvider>
      </TestProvider>,
    )

    expect(screen.getByTestId('selected-annotations')).toHaveTextContent('')
  })
})
