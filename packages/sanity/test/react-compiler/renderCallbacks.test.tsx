import {join} from 'node:path'

import {defineSchema, EditorProvider, type RangeDecoration} from '@portabletext/editor'
import {createPortableTextMemberSchemaTypes} from '@portabletext/sanity-bridge'
import {
  type ArraySchemaType,
  defineArrayMember,
  defineField,
  defineType,
  type ObjectSchemaType,
  type Path,
  type PortableTextBlock,
  type PortableTextObject,
  type PortableTextTextBlock,
  type SchemaType,
} from '@sanity/types'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {type ComponentType, type ReactNode, Suspense, useEffect} from 'react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {useMiddlewareComponents} from '../../src/core/config/components/useMiddlewareComponents'
import {type ActiveToolLayoutProps} from '../../src/core/config/studio/types'
import {type PluginOptions, type SingleWorkspace, type Tool} from '../../src/core/config/types'
import {FormInput} from '../../src/core/form/components/FormInput'
import {useResolveDefaultComponent} from '../../src/core/form/form-components-hooks/useResolveDefaultComponent'
import {PortableTextMarkersProvider} from '../../src/core/form/inputs/PortableText/contexts/PortableTextMarkers'
import {PortableTextMemberItemsProvider} from '../../src/core/form/inputs/PortableText/contexts/PortableTextMembers'
import {PortableTextMemberSchemaTypesProvider} from '../../src/core/form/inputs/PortableText/contexts/PortableTextMemberSchemaTypes'
import {
  SelectedAnnotationsProvider,
  useSelectedAnnotations,
} from '../../src/core/form/inputs/PortableText/contexts/SelectedAnnotationsContext'
import {Annotation} from '../../src/core/form/inputs/PortableText/object/Annotation'
import {BlockObject} from '../../src/core/form/inputs/PortableText/object/BlockObject'
import {InlineObject} from '../../src/core/form/inputs/PortableText/object/InlineObject'
import {PortableTextEditorPlugins} from '../../src/core/form/inputs/PortableText/object/Plugins'
import {usePresenceCursorDecorations} from '../../src/core/form/inputs/PortableText/presence-cursors/usePresenceCursorDecorations'
import {Decorator} from '../../src/core/form/inputs/PortableText/text/Decorator'
import {ListItem} from '../../src/core/form/inputs/PortableText/text/ListItem'
import {Style} from '../../src/core/form/inputs/PortableText/text/Style'
import {TextBlock} from '../../src/core/form/inputs/PortableText/text/TextBlock'
import {createPatchChannel} from '../../src/core/form/patch/PatchChannel'
import {DocumentFieldActionsProvider} from '../../src/core/form/studio/contexts/DocumentFieldActions'
import {PresenceProvider} from '../../src/core/form/studio/contexts/Presence'
import {FormBuilder} from '../../src/core/form/studio/FormBuilder'
import {FormProvider} from '../../src/core/form/studio/FormProvider'
import {
  type BlockAnnotationProps,
  type BlockProps,
  type BlockStyleProps,
  type PortableTextPluginsProps,
} from '../../src/core/form/types/blockProps'
import {type ObjectInputProps, type StringInputProps} from '../../src/core/form/types/inputProps'
import {type FormNodePresence} from '../../src/core/presence/types'
import {createSchema} from '../../src/core/schema/createSchema'
import {ColorSchemeProvider} from '../../src/core/studio/colorScheme'
import {UserColorManagerProvider} from '../../src/core/user-color/provider'
import {PreviewHeader} from '../../src/presentation/preview/PreviewHeader'
import {createTestProvider} from '../testUtils/TestProvider'
import {
  assertReactCompilerMemoized,
  auditStudioRenderCallbacks,
  CompiledConditionalRenderDefaultWrapper,
  CompiledRenderCallbackHost,
  CompiledRenderDefaultWrapper,
} from './renderCallbackHarness'

const SRC_ROOT = join(import.meta.dirname, '../../src')

const NOOP = () => undefined
const EMPTY_RENDER = () => <span data-testid="noop-render" />

const PRESENCE_FIELD_PATH: Path = ['body']

function PresenceCursorDecorationsObserver(props: {
  onDecorations: (decorations: RangeDecoration[]) => void
}) {
  const {onDecorations} = props
  const decorations = usePresenceCursorDecorations({path: PRESENCE_FIELD_PATH})
  useEffect(() => {
    onDecorations(decorations)
  }, [decorations, onDecorations])
  return null
}

function SelectedAnnotationsObserver() {
  const {annotations} = useSelectedAnnotations()
  return (
    <output data-testid="selected-annotations-count">
      {annotations.map((entry) => entry.key).join(',')}
    </output>
  )
}

function buildPortableTextSchema(overrides?: {
  annotationComponent?: ComponentType<BlockAnnotationProps>
  pluginsComponent?: ComponentType<PortableTextPluginsProps>
}) {
  const schema = createSchema({
    name: 'default',
    types: [
      defineType({
        type: 'document',
        name: 'article',
        fields: [
          defineField({
            name: 'body',
            type: 'array',
            components: overrides?.pluginsComponent
              ? {portableText: {plugins: overrides.pluginsComponent}}
              : undefined,
            of: [
              defineArrayMember({
                type: 'block',
                styles: [{title: 'Normal', value: 'normal'}],
                lists: [{title: 'Bullet', value: 'bullet'}],
                marks: {
                  decorators: [{title: 'Strong', value: 'strong'}],
                  annotations: [
                    {
                      name: 'link',
                      type: 'object',
                      title: 'Link',
                      fields: [defineField({name: 'href', type: 'url'})],
                      components: overrides?.annotationComponent
                        ? {annotation: overrides.annotationComponent}
                        : undefined,
                    },
                  ],
                },
                of: [
                  defineArrayMember({
                    name: 'inlineNote',
                    type: 'object',
                    fields: [defineField({name: 'text', type: 'string'})],
                  }),
                ],
              }),
              defineArrayMember({
                name: 'callout',
                type: 'object',
                fields: [defineField({name: 'text', type: 'string'})],
              }),
            ],
          }),
        ],
      }),
    ],
  })

  const docType = schema.get('article') as ObjectSchemaType
  const bodyField = docType.fields.find((f) => f.name === 'body')!
  const bodySchemaType = bodyField.type as ArraySchemaType<PortableTextBlock>
  const memberSchemaTypes = createPortableTextMemberSchemaTypes(bodySchemaType)

  return {schema, docType, bodySchemaType, memberSchemaTypes}
}

async function createPortableTextWrapper(
  docType: ObjectSchemaType,
  bodySchemaType: ArraySchemaType<PortableTextBlock>,
) {
  const BaseProvider = await createTestProvider()
  const patchChannel = createPatchChannel()
  const pteSchema = defineSchema({
    annotations: [{name: 'link'}],
    blockObjects: [{name: 'callout'}],
    decorators: [{name: 'strong'}],
    inlineObjects: [{name: 'inlineNote'}],
    lists: [{name: 'bullet'}],
    styles: [{name: 'normal'}],
  })

  return function PortableTextTestWrapper({children}: {children: ReactNode}) {
    return (
      <BaseProvider>
        <FormProvider
          __internal_patchChannel={patchChannel}
          changesOpen={false}
          collapsedFieldSets={undefined}
          collapsedPaths={undefined}
          focusPath={[]}
          focused={false}
          groups={[]}
          id="root"
          onChange={NOOP}
          onFieldGroupSelect={NOOP}
          onPathBlur={NOOP}
          onPathFocus={NOOP}
          onPathOpen={NOOP}
          onSetFieldSetCollapsed={NOOP}
          onSetPathCollapsed={NOOP}
          presence={[]}
          schemaType={docType}
          validation={[]}
        >
          <EditorProvider initialConfig={{schemaDefinition: pteSchema, initialValue: []}}>
            <PortableTextMemberSchemaTypesProvider schemaType={bodySchemaType}>
              <PortableTextMemberItemsProvider memberItems={[]}>
                <PortableTextMarkersProvider markers={[]}>
                  <SelectedAnnotationsProvider>{children}</SelectedAnnotationsProvider>
                </PortableTextMarkersProvider>
              </PortableTextMemberItemsProvider>
            </PortableTextMemberSchemaTypesProvider>
          </EditorProvider>
        </FormProvider>
      </BaseProvider>
    )
  }
}

describe('React Compiler render callback harness', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  afterEach(() => {
    const reactHookErrors = consoleErrorSpy.mock.calls
      .map((args: unknown[]) => args.map(String).join(' '))
      .filter(
        (msg: string) =>
          msg.includes('useMemoCache') ||
          msg.includes('Rules of Hooks') ||
          msg.includes('fewer hooks') ||
          msg.includes('more hooks') ||
          msg.includes('Invalid hook call'),
      )
    consoleErrorSpy.mockRestore()
    expect(reactHookErrors).toEqual([])
  })

  it('verifies the test fixtures are actually compiled by React Compiler', () => {
    assertReactCompilerMemoized(CompiledRenderDefaultWrapper, 'renderDefault')
    assertReactCompilerMemoized(CompiledConditionalRenderDefaultWrapper, 'renderDefault')
    assertReactCompilerMemoized(CompiledRenderCallbackHost, 'render(')
  })

  it('statically verifies no Studio renderDefault or render* callback is a hook-calling or _c()-compiled function', () => {
    const violations = auditStudioRenderCallbacks(SRC_ROOT)
    expect(violations).toEqual([])
  })

  describe('Portable Text renderDefault sites under React Compiler', () => {
    it('Annotation: preserves hook count and SelectedAnnotations registration across compiled re-renders', async () => {
      const {docType, bodySchemaType, memberSchemaTypes} = buildPortableTextSchema({
        annotationComponent: CompiledRenderDefaultWrapper,
      })
      const wrapper = await createPortableTextWrapper(docType, bodySchemaType)
      const linkSchemaType = memberSchemaTypes.annotations.find((a) => a.name === 'link')!
      const annotationValue: PortableTextObject = {_key: 'ann-1', _type: 'link'}

      const baseProps = {
        editorNodeFocused: true,
        floatingBoundary: null,
        focused: false,
        onItemClose: NOOP,
        onItemOpen: NOOP,
        onPathFocus: NOOP,
        path: [{_key: 'block-1'}, 'children', {_key: 'span-1'}],
        referenceBoundary: null,
        renderField: EMPTY_RENDER,
        renderInput: EMPTY_RENDER,
        renderItem: EMPTY_RENDER,
        renderPreview: EMPTY_RENDER,
        schemaType: linkSchemaType,
        setElementRef: NOOP,
        value: annotationValue,
      }

      const {rerender} = render(
        <>
          <SelectedAnnotationsObserver />
          <Annotation {...baseProps} selected>
            <span>annotated text</span>
          </Annotation>
        </>,
        {wrapper},
      )

      expect(screen.getByTestId('selected-annotations-count')).toHaveTextContent('ann-1')

      // Local state update in compiled custom component skips props.renderDefault(props).
      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
      expect(screen.getByTestId('selected-annotations-count')).toHaveTextContent('ann-1')

      // Deselecting must cleanly unregister the annotation.
      rerender(
        <>
          <SelectedAnnotationsObserver />
          <Annotation {...baseProps} selected={false}>
            <span>annotated text</span>
          </Annotation>
        </>,
      )
      expect(screen.getByTestId('selected-annotations-count')).toHaveTextContent('')

      // Re-selecting must cleanly re-register.
      rerender(
        <>
          <SelectedAnnotationsObserver />
          <Annotation {...baseProps} selected>
            <span>annotated text</span>
          </Annotation>
        </>,
      )
      expect(screen.getByTestId('selected-annotations-count')).toHaveTextContent('ann-1')
    })

    it('Annotation: supports conditional renderDefault calls inside compiled custom components', async () => {
      const {docType, bodySchemaType, memberSchemaTypes} = buildPortableTextSchema({
        annotationComponent: CompiledConditionalRenderDefaultWrapper,
      })
      const wrapper = await createPortableTextWrapper(docType, bodySchemaType)
      const linkSchemaType = memberSchemaTypes.annotations.find((a) => a.name === 'link')!

      render(
        <>
          <SelectedAnnotationsObserver />
          <Annotation
            editorNodeFocused
            floatingBoundary={null}
            focused={false}
            onItemClose={NOOP}
            onItemOpen={NOOP}
            onPathFocus={NOOP}
            path={[{_key: 'block-1'}, 'children', {_key: 'span-1'}]}
            referenceBoundary={null}
            renderField={EMPTY_RENDER}
            renderInput={EMPTY_RENDER}
            renderItem={EMPTY_RENDER}
            renderPreview={EMPTY_RENDER}
            schemaType={linkSchemaType}
            selected
            setElementRef={NOOP}
            value={{_key: 'ann-2', _type: 'link'}}
          >
            <span>conditional annotation</span>
          </Annotation>
        </>,
        {wrapper},
      )

      expect(screen.getByTestId('selected-annotations-count')).toHaveTextContent('ann-2')
      await userEvent.click(screen.getByTestId('compiler-toggle'))
      expect(screen.getByTestId('selected-annotations-count')).toHaveTextContent('')
      await userEvent.click(screen.getByTestId('compiler-toggle'))
      expect(screen.getByTestId('selected-annotations-count')).toHaveTextContent('ann-2')
    })

    it('BlockObject: componentProps.renderDefault survives compiled custom component re-renders', async () => {
      const {docType, bodySchemaType, memberSchemaTypes} = buildPortableTextSchema()
      const wrapper = await createPortableTextWrapper(docType, bodySchemaType)
      const calloutSchemaType = memberSchemaTypes.blockObjects.find((b) => b.name === 'callout')!
      const renderBlock = (blockProps: Omit<BlockProps, 'renderDefault'>) => (
        <CompiledRenderDefaultWrapper {...(blockProps as BlockProps)} />
      )

      render(
        <BlockObject
          floatingBoundary={null}
          focused={false}
          isFullscreen={false}
          onItemClose={NOOP}
          onItemOpen={NOOP}
          onItemRemove={NOOP}
          onPathFocus={NOOP}
          path={[{_key: 'callout-1'}]}
          readOnly={false}
          referenceBoundary={null}
          relativePath={[{_key: 'callout-1'}]}
          renderBlock={renderBlock}
          renderField={EMPTY_RENDER}
          renderInput={EMPTY_RENDER}
          renderItem={EMPTY_RENDER}
          renderPreview={() => <div data-testid="block-preview">callout preview</div>}
          schemaType={calloutSchemaType}
          selected={false}
          setElementRef={NOOP}
          value={{_key: 'callout-1', _type: 'callout'}}
        />,
        {wrapper},
      )

      expect(screen.getByTestId('block-preview')).toBeInTheDocument()
      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
      expect(screen.getByTestId('block-preview')).toBeInTheDocument()
    })

    it('InlineObject: componentProps.renderDefault survives compiled custom component re-renders', async () => {
      const {docType, bodySchemaType, memberSchemaTypes} = buildPortableTextSchema()
      const wrapper = await createPortableTextWrapper(docType, bodySchemaType)
      const inlineSchemaType = memberSchemaTypes.inlineObjects.find((b) => b.name === 'inlineNote')!
      const renderInlineBlock = (blockProps: Omit<BlockProps, 'renderDefault'>) => (
        <CompiledRenderDefaultWrapper {...(blockProps as BlockProps)} />
      )

      render(
        <InlineObject
          floatingBoundary={null}
          focused={false}
          onItemClose={NOOP}
          onItemOpen={NOOP}
          onPathFocus={NOOP}
          path={[{_key: 'block-1'}, 'children', {_key: 'inline-1'}]}
          readOnly={false}
          referenceBoundary={null}
          relativePath={[{_key: 'block-1'}, 'children', {_key: 'inline-1'}]}
          renderField={EMPTY_RENDER}
          renderInlineBlock={renderInlineBlock}
          renderInput={EMPTY_RENDER}
          renderItem={EMPTY_RENDER}
          renderPreview={() => <span data-testid="inline-preview">inline preview</span>}
          schemaType={inlineSchemaType}
          selected={false}
          setElementRef={NOOP}
          value={{_key: 'inline-1', _type: 'inlineNote'}}
        />,
        {wrapper},
      )

      expect(screen.getByTestId('inline-preview')).toBeInTheDocument()
      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
      expect(screen.getByTestId('inline-preview')).toBeInTheDocument()
    })

    it('TextBlock: componentProps.renderDefault survives compiled custom component re-renders', async () => {
      const {docType, bodySchemaType, memberSchemaTypes} = buildPortableTextSchema()
      const wrapper = await createPortableTextWrapper(docType, bodySchemaType)
      const renderBlock = (blockProps: Omit<BlockProps, 'renderDefault'>) => (
        <CompiledRenderDefaultWrapper {...(blockProps as BlockProps)} />
      )
      const textBlockValue: PortableTextTextBlock = {
        _key: 'text-block-1',
        _type: 'block',
        children: [{_key: 'span-1', _type: 'span', marks: [], text: 'hello'}],
        markDefs: [],
        style: 'normal',
      }

      render(
        <TextBlock
          floatingBoundary={null}
          focused={false}
          isFullscreen={false}
          listItem={undefined}
          onItemClose={NOOP}
          onItemOpen={NOOP}
          onItemRemove={NOOP}
          onPathFocus={NOOP}
          path={[{_key: 'text-block-1'}]}
          readOnly={false}
          referenceBoundary={null}
          relativePath={[{_key: 'text-block-1'}]}
          renderBlock={renderBlock}
          renderField={EMPTY_RENDER}
          renderInput={EMPTY_RENDER}
          renderItem={EMPTY_RENDER}
          renderPreview={EMPTY_RENDER}
          schemaType={memberSchemaTypes.block}
          selected={false}
          setElementRef={NOOP}
          spellCheck={false}
          value={textBlockValue}
        >
          <span data-testid="text-block-child">hello</span>
        </TextBlock>,
        {wrapper},
      )

      expect(screen.getByTestId('text-block-child')).toBeInTheDocument()
      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
      expect(screen.getByTestId('text-block-child')).toBeInTheDocument()
    })

    it('ListItem: renderDefault survives compiled custom component re-renders', async () => {
      const {docType, bodySchemaType, memberSchemaTypes} = buildPortableTextSchema()
      const wrapper = await createPortableTextWrapper(docType, bodySchemaType)
      const listSchemaType = {
        ...memberSchemaTypes.lists[0],
        component: CompiledRenderDefaultWrapper,
      }
      const block: PortableTextTextBlock = {
        _key: 'list-block-1',
        _type: 'block',
        children: [{_key: 's1', _type: 'span', marks: [], text: 'item'}],
        level: 1,
        listItem: 'bullet',
        markDefs: [],
        style: 'normal',
      }

      render(
        <ListItem block={block} focused={false} sanitySchemaType={listSchemaType} selected={false}>
          <span data-testid="list-item-child">item</span>
        </ListItem>,
        {wrapper},
      )

      expect(screen.getByTestId('list-item-child')).toBeInTheDocument()
      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
      expect(screen.getByTestId('list-item-child')).toBeInTheDocument()
    })

    it('Style: renderDefault survives compiled custom component re-renders', async () => {
      const {docType, bodySchemaType, memberSchemaTypes} = buildPortableTextSchema()
      const wrapper = await createPortableTextWrapper(docType, bodySchemaType)
      const styleSchemaType = {
        ...memberSchemaTypes.styles[0],
        component: CompiledRenderDefaultWrapper,
      }
      const block: PortableTextTextBlock = {
        _key: 'style-block-1',
        _type: 'block',
        children: [{_key: 's1', _type: 'span', marks: [], text: 'styled'}],
        markDefs: [],
        style: 'normal',
      }

      render(
        <Style block={block} focused={false} sanitySchemaType={styleSchemaType} selected={false}>
          <span data-testid="style-child">styled</span>
        </Style>,
        {wrapper},
      )

      expect(screen.getByTestId('style-child')).toBeInTheDocument()
      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
      expect(screen.getByTestId('style-child')).toBeInTheDocument()
    })

    it('Decorator: renderDefault survives compiled custom component re-renders', async () => {
      const schema = createSchema({
        name: 'default',
        types: [
          defineType({
            type: 'document',
            name: 'article',
            fields: [
              defineField({
                name: 'body',
                type: 'array',
                of: [
                  defineArrayMember({
                    type: 'block',
                    marks: {
                      decorators: [
                        {
                          title: 'Strong',
                          value: 'strong',
                          component: CompiledRenderDefaultWrapper,
                        },
                      ],
                    },
                  }),
                ],
              }),
            ],
          }),
        ],
      })
      const docType = schema.get('article') as ObjectSchemaType
      const bodySchemaType = docType.fields.find((f) => f.name === 'body')!
        .type as ArraySchemaType<PortableTextBlock>
      const wrapper = await createPortableTextWrapper(docType, bodySchemaType)

      render(
        <Decorator
          decorator="strong"
          focused={false}
          path={[{_key: 'b1'}, 'children', {_key: 's1'}]}
          portableTextPath={['body']}
          readOnly={false}
          renderDefault={({children}) => children}
          selected={false}
        >
          <span data-testid="decorator-child">bold</span>
        </Decorator>,
        {wrapper},
      )

      expect(screen.getByTestId('decorator-child')).toBeInTheDocument()
      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
      expect(screen.getByTestId('decorator-child')).toBeInTheDocument()
    })

    it('PortableTextEditorPlugins: renderDefault survives compiled custom component re-renders', async () => {
      const {docType, bodySchemaType} = buildPortableTextSchema({
        pluginsComponent: CompiledRenderDefaultWrapper,
      })
      const wrapper = await createPortableTextWrapper(docType, bodySchemaType)

      render(<PortableTextEditorPlugins schemaType={bodySchemaType} />, {wrapper})

      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
    })
  })

  describe('Shared Studio & Form renderDefault and render* callbacks under React Compiler', () => {
    it('useMiddlewareComponents: renderDefault is hook-free and referentially stable across re-renders', async () => {
      const seenRenderDefaults: Array<ActiveToolLayoutProps['renderDefault']> = []
      function SpyMiddleware(props: ActiveToolLayoutProps) {
        seenRenderDefaults.push(props.renderDefault)
        return <CompiledRenderDefaultWrapper {...props} />
      }
      function DefaultToolLayout(props: ActiveToolLayoutProps) {
        return <span data-testid="middleware-default">tool:{props.activeTool.title}</span>
      }

      const pickActiveToolLayout = (plugin: PluginOptions): ComponentType<ActiveToolLayoutProps> =>
        plugin.studio?.components?.activeToolLayout as ComponentType<ActiveToolLayoutProps>

      function ToolLayoutHost({tool}: {tool: Tool}) {
        const Component = useMiddlewareComponents({
          defaultComponent: DefaultToolLayout,
          pick: pickActiveToolLayout,
        })
        // oxlint-disable-next-line react/static-components -- exercises useMiddlewareComponents directly
        return <Component activeTool={tool} renderDefault={EMPTY_RENDER} />
      }

      const config: Partial<SingleWorkspace> = {
        name: 'default',
        projectId: 'test',
        dataset: 'test',
        schema: {types: []},
        studio: {components: {activeToolLayout: SpyMiddleware}},
      }
      const TestProvider = await createTestProvider({config})
      const firstTool: Tool = {name: 'first', title: 'first', component: EMPTY_RENDER}
      const secondTool: Tool = {name: 'second', title: 'second', component: EMPTY_RENDER}

      const {rerender} = render(
        <TestProvider>
          <Suspense fallback={null}>
            <ToolLayoutHost tool={firstTool} />
          </Suspense>
        </TestProvider>,
      )

      expect(await screen.findByTestId('middleware-default')).toHaveTextContent('tool:first')
      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
      expect(screen.getByTestId('middleware-default')).toHaveTextContent('tool:first')

      rerender(
        <TestProvider>
          <Suspense fallback={null}>
            <ToolLayoutHost tool={secondTool} />
          </Suspense>
        </TestProvider>,
      )
      expect(await screen.findByTestId('middleware-default')).toHaveTextContent('tool:second')
      expect(seenRenderDefaults.length).toBeGreaterThanOrEqual(2)
      expect(seenRenderDefaults[0]).toBe(seenRenderDefaults[seenRenderDefaults.length - 1])
    })

    it('useResolveDefaultComponent: renderDefault survives compiled custom component re-renders', async () => {
      interface ResolvedProps {
        schemaType: SchemaType
        value: string
        renderDefault: (props: ResolvedProps) => React.JSX.Element
      }

      function BuiltinComponent(props: Omit<ResolvedProps, 'renderDefault'>) {
        return <span data-testid="resolved-default">builtin:{props.value}</span>
      }

      const resolver = (
        schemaType: SchemaType,
      ): ComponentType<Omit<ResolvedProps, 'renderDefault'>> => {
        if (
          (
            schemaType as {
              components?: {input?: ComponentType<Omit<ResolvedProps, 'renderDefault'>>}
            }
          ).components?.input
        ) {
          return (
            schemaType as {components: {input: ComponentType<Omit<ResolvedProps, 'renderDefault'>>}}
          ).components.input
        }
        return BuiltinComponent
      }

      function ResolverHost({schemaType, value}: {schemaType: SchemaType; value: string}) {
        return useResolveDefaultComponent<ResolvedProps>({
          componentProps: {schemaType, value},
          componentResolver: resolver,
        })
      }

      const schema = createSchema({
        name: 'default',
        types: [
          defineType({
            type: 'string',
            name: 'customString',
            components: {input: CompiledRenderDefaultWrapper as ComponentType<StringInputProps>},
          }),
        ],
      })
      const customType = schema.get('customString')!

      render(<ResolverHost schemaType={customType} value="ok" />)

      expect(screen.getByTestId('resolved-default')).toHaveTextContent('builtin:ok')
      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
      expect(screen.getByTestId('resolved-default')).toHaveTextContent('builtin:ok')
    })

    it('PreviewHeader: renderDefault survives compiled custom component re-renders', async () => {
      const TestProvider = await createTestProvider()

      const mockPresentationSnapshot = {
        matches: () => false,
        context: {visualEditingOverlaysEnabled: false},
      }
      const mockPreviewUrlSnapshot = {
        hasTag: () => false,
        context: {allowOrigins: [], previewUrl: new URL('http://localhost/')},
      }
      const mockOpenPreviewUrlSnapshot = {
        context: {previewMode: false, previewUrlSecret: null},
      }
      const makeActorRef = <T,>(snapshot: T) => ({
        getSnapshot: () => snapshot,
        subscribe: () => ({unsubscribe: NOOP}),
        send: NOOP,
      })

      render(
        <TestProvider>
          <PreviewHeader
            canSharePreviewAccess={false}
            canToggleSharePreviewAccess={false}
            canUseSharedPreviewAccess={false}
            documentPanelOpen={false}
            handlesPerspectiveChange={false}
            handlesVariantChange={false}
            iframeRef={{current: null}}
            initialUrl={new URL('http://localhost/')}
            loadersConnection="connected"
            navigatorEnabled={false}
            onPathChange={NOOP}
            onRefresh={NOOP}
            openPopup={NOOP}
            openPreviewUrlRef={makeActorRef(mockOpenPreviewUrlSnapshot) as never}
            options={{component: CompiledRenderDefaultWrapper as never}}
            overlaysConnection="connected"
            perspective="drafts"
            presentationRef={makeActorRef(mockPresentationSnapshot) as never}
            previewUrl="/"
            previewUrlRef={makeActorRef(mockPreviewUrlSnapshot) as never}
            setViewport={NOOP}
            targetOrigin="http://localhost"
            toggleDocumentPanel={NOOP}
            toggleNavigator={NOOP}
            toggleOverlay={NOOP}
            variant={undefined}
            vercelProtectionBypass={null}
            viewport="desktop"
          />
        </TestProvider>,
      )

      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
    })

    it('FormInput: fallback renderBlock/renderInlineBlock/renderAnnotation survives compiled re-renders', async () => {
      const TestProvider = await createTestProvider()
      let capturedRenderAnnotation: ((props: never) => ReactNode) | undefined

      const schema = createSchema({
        name: 'default',
        types: [
          defineType({
            type: 'document',
            name: 'doc',
            fields: [
              defineField({
                name: 'section',
                type: 'object',
                fields: [defineField({name: 'title', type: 'string'})],
              }),
            ],
          }),
        ],
      })
      const docType = schema.get('doc') as ObjectSchemaType
      const sectionField = docType.fields[0]

      const computeDiff = () => {
        throw new Error('not used by this test')
      }

      const objectInputProps: ObjectInputProps = {
        __unstable_computeDiff: computeDiff,
        changed: false,
        changedFromBaseVariant: false,
        displayInlineChanges: false,
        hasBaseVariant: false,
        hasUpstreamVersion: false,
        elementProps: {
          'aria-describedby': undefined,
          'id': 'root',
          'onBlur': NOOP,
          'onFocus': NOOP,
          'ref': {current: null},
          'style': {},
        },
        focusPath: [],
        focused: false,
        groups: [],
        id: 'root',
        level: 0,
        members: [
          {
            kind: 'field',
            key: 'field-section',
            name: 'section',
            index: 0,
            open: false,
            collapsed: false,
            collapsible: false,
            inSelectedGroup: true,
            groups: [],
            path: ['section'],
            field: {
              __unstable_computeDiff: computeDiff,
              changed: false,
              changedFromBaseVariant: false,
              hasBaseVariant: false,
              hasUpstreamVersion: false,
              id: 'section',
              level: 1,
              path: ['section'],
              presence: [],
              validation: [],
              schemaType: sectionField.type as ObjectSchemaType,
              value: {title: 'hi'},
            },
          },
        ],
        onChange: NOOP,
        onFieldClose: NOOP,
        onFieldCollapse: NOOP,
        onFieldGroupSelect: NOOP,
        onFieldOpen: NOOP,
        onFieldSetCollapse: NOOP,
        onFieldSetExpand: NOOP,
        onFieldExpand: NOOP,
        onPathFocus: NOOP,
        path: [],
        presence: [],
        renderDefault: EMPTY_RENDER,
        renderField: (fieldProps) => <>{fieldProps.children}</>,
        renderInput: (inputProps) => {
          capturedRenderAnnotation = (inputProps as ObjectInputProps).renderAnnotation as
            | ((props: never) => ReactNode)
            | undefined
          return <span data-testid="captured-input" />
        },
        renderItem: EMPTY_RENDER,
        renderPreview: EMPTY_RENDER,
        schemaType: docType,
        validation: [],
        value: {section: {title: 'hi'}},
      }

      const patchChannel = createPatchChannel()
      render(
        <TestProvider>
          <FormProvider
            __internal_patchChannel={patchChannel}
            changesOpen={false}
            collapsedFieldSets={undefined}
            collapsedPaths={undefined}
            focusPath={[]}
            focused={false}
            groups={[]}
            id="root"
            onChange={NOOP}
            onFieldGroupSelect={NOOP}
            onPathBlur={NOOP}
            onPathFocus={NOOP}
            onPathOpen={NOOP}
            onSetFieldSetCollapsed={NOOP}
            onSetPathCollapsed={NOOP}
            presence={[]}
            schemaType={docType}
            validation={[]}
          >
            <DocumentFieldActionsProvider actions={[]}>
              <FormInput {...objectInputProps} absolutePath={['section']} />
            </DocumentFieldActionsProvider>
          </FormProvider>
        </TestProvider>,
      )

      expect(capturedRenderAnnotation).toBeDefined()

      render(
        <CompiledRenderCallbackHost
          render={capturedRenderAnnotation!}
          renderProps={{path: ['section']} as never}
        />,
      )
      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-callback-host')).toHaveAttribute(
        'data-rerender-count',
        '1',
      )
    })

    it('FormBuilder: renderDefault and render* callbacks (renderField, renderInput, renderItem, renderPreview, renderBlock, renderInlineBlock, renderAnnotation) survive compiled re-renders', async () => {
      const TestProvider = await createTestProvider()
      let capturedInputProps: ObjectInputProps | undefined
      const captureInputProps = (props: ObjectInputProps) => {
        capturedInputProps = props
      }

      function CompiledRootInput(props: ObjectInputProps) {
        captureInputProps(props)
        return <CompiledRenderDefaultWrapper {...props} />
      }

      const schema = createSchema({
        name: 'default',
        types: [
          defineType({
            type: 'document',
            name: 'post',
            components: {input: CompiledRootInput},
            fields: [defineField({name: 'title', type: 'string'})],
          }),
        ],
      })
      const postType = schema.get('post') as ObjectSchemaType
      const patchChannel = createPatchChannel()

      render(
        <TestProvider>
          <FormBuilder
            __internal_patchChannel={patchChannel}
            changed={false}
            changesOpen={false}
            collapsedFieldSets={undefined}
            collapsedPaths={undefined}
            focusPath={[]}
            focused={false}
            groups={[]}
            hasUpstreamVersion={false}
            id="root"
            members={[]}
            onChange={NOOP}
            onFieldGroupSelect={NOOP}
            onPathBlur={NOOP}
            onPathFocus={NOOP}
            onPathOpen={NOOP}
            onSetFieldSetCollapsed={NOOP}
            onSetPathCollapsed={NOOP}
            presence={[]}
            schemaType={postType}
            validation={[]}
            value={{_id: 'post-1', _type: 'post', title: 'Hello'}}
          />
        </TestProvider>,
      )

      await screen.findByTestId('compiler-wrapper')
      expect(capturedInputProps).toBeDefined()
      for (const callbackName of [
        'renderDefault',
        'renderField',
        'renderInput',
        'renderItem',
        'renderPreview',
        'renderBlock',
        'renderInlineBlock',
        'renderAnnotation',
      ] as const) {
        expect(capturedInputProps![callbackName]).toBeTypeOf('function')
      }

      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-wrapper')).toHaveAttribute('data-rerender-count', '1')
    })

    it('renderDefault forwards overridden props from compiled custom components', async () => {
      function OverridingStyle(props: BlockStyleProps) {
        return (
          <div data-testid="overriding-style">
            {props.renderDefault({
              ...props,
              children: <span data-testid="overridden-child">custom-child</span>,
            })}
          </div>
        )
      }
      assertReactCompilerMemoized(OverridingStyle)

      const {docType, bodySchemaType, memberSchemaTypes} = buildPortableTextSchema()
      const wrapper = await createPortableTextWrapper(docType, bodySchemaType)
      const styleSchemaType = {
        ...memberSchemaTypes.styles[0],
        component: OverridingStyle,
      }
      const block: PortableTextTextBlock = {
        _key: 'override-style-block',
        _type: 'block',
        children: [{_key: 's1', _type: 'span', marks: [], text: 'original'}],
        markDefs: [],
        style: 'normal',
      }

      render(
        <Style block={block} focused={false} sanitySchemaType={styleSchemaType} selected={false}>
          <span>original-child</span>
        </Style>,
        {wrapper},
      )

      expect(screen.getByTestId('overridden-child')).toHaveTextContent('custom-child')
      expect(screen.queryByText('original-child')).not.toBeInTheDocument()
    })
  })

  describe('Portable Text range decorations under React Compiler', () => {
    it('usePresenceCursorDecorations: the cursor component survives compiled re-renders', async () => {
      // The editor calls a range decoration's `component` as a plain function while it renders a
      // leaf, inside a branch its own memo cache can skip, the way this host calls `render`.
      const TestProvider = await createTestProvider()
      const spanPath: Path = [{_key: 'block'}, 'children', {_key: 'span'}]
      const presence: FormNodePresence = {
        lastActiveAt: '2024-01-01T00:00:00.000Z',
        path: [...PRESENCE_FIELD_PATH, ...spanPath],
        selection: {
          anchor: {offset: 2, path: spanPath},
          backward: false,
          focus: {offset: 2, path: spanPath},
        },
        sessionId: 'session-remote',
        user: {displayName: 'Remote User', id: 'remote-user'},
      }
      let decorations: RangeDecoration[] = []

      render(
        <TestProvider>
          <PresenceProvider presence={[presence]}>
            <PresenceCursorDecorationsObserver
              onDecorations={(next) => {
                decorations = next
              }}
            />
          </PresenceProvider>
        </TestProvider>,
      )
      await waitFor(() => expect(decorations).toHaveLength(1))

      render(
        <TestProvider>
          <ColorSchemeProvider scheme="light">
            <UserColorManagerProvider>
              <CompiledRenderCallbackHost
                render={decorations[0].component}
                renderProps={{children: <span data-testid="decorated-span">text</span>}}
              />
            </UserColorManagerProvider>
          </ColorSchemeProvider>
        </TestProvider>,
      )
      await userEvent.click(screen.getByTestId('compiler-rerender'))
      expect(screen.getByTestId('compiler-callback-host')).toHaveAttribute(
        'data-rerender-count',
        '1',
      )
      expect(screen.getByTestId('decorated-span')).toHaveTextContent('text')
    })
  })
})
