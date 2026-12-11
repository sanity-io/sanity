import {readdirSync, readFileSync} from 'node:fs'
import {join, relative} from 'node:path'

import {defineField, defineType, type ObjectSchemaType, type SchemaType} from '@sanity/types'
import {render} from '@testing-library/react'
import {type ComponentType, isValidElement} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {
  PreviewHeader,
  type PreviewHeaderProps,
} from '../../../../presentation/preview/PreviewHeader'
import {useResolveDefaultComponent} from '../../../form/form-components-hooks/useResolveDefaultComponent'
import {DefaultAnnotationComponent} from '../../../form/inputs/PortableText/object/Annotation'
import {DefaultBlockObjectComponent} from '../../../form/inputs/PortableText/object/BlockObject'
import {DefaultInlineObjectComponent} from '../../../form/inputs/PortableText/object/InlineObject'
import {renderDefaultPlugins as DefaultPortableTextPluginsComponent} from '../../../form/inputs/PortableText/object/Plugins'
import {ListItem} from '../../../form/inputs/PortableText/text/ListItem'
import {Style} from '../../../form/inputs/PortableText/text/Style'
import {DefaultComponent as DefaultTextBlockComponent} from '../../../form/inputs/PortableText/text/TextBlock'
import {
  defaultResolveAnnotationComponent,
  defaultResolveBlockComponent,
  defaultResolveInlineBlockComponent,
} from '../../../form/studio/inputResolver/blockResolver'
import {defaultResolveFieldComponent} from '../../../form/studio/inputResolver/fieldResolver'
import {defaultResolveInputComponent} from '../../../form/studio/inputResolver/inputResolver'
import {defaultResolveItemComponent} from '../../../form/studio/inputResolver/itemResolver'
import {defaultResolvePreviewComponent} from '../../../form/studio/inputResolver/previewResolver'
import {
  type BlockAnnotationProps,
  type BlockListItemProps,
  type BlockProps,
  type BlockStyleProps,
  type PortableTextPluginsProps,
} from '../../../form/types/blockProps'
import {createSchema} from '../../../schema/createSchema'
import {type ToolMenuProps} from '../../studio/types'
import {type PluginOptions, type SingleWorkspace} from '../../types'
import {useMiddlewareComponents} from '../useMiddlewareComponents'

const SRC_ROOT = join(import.meta.dirname, '../../../..')

/**
 * Every production file in `packages/sanity/src` that supplies a `renderDefault` callback.
 *
 * Custom components invoke `props.renderDefault(props)` as a plain function, so React Compiler
 * may memoize the call and skip it on re-renders when `props` is unchanged. Every `renderDefault`
 * callback MUST therefore be hook-free at its top level (returning `<InnerWithHooks {...props} />`
 * instead of calling hooks directly).
 *
 * Adding a new `renderDefault` site fails this test until the site is verified hook-free and
 * covered by the runtime checks below.
 */
const AUDITED_RENDER_DEFAULT_SITES = [
  'core/config/components/useMiddlewareComponents.tsx',
  'core/form/form-components-hooks/useResolveDefaultComponent.tsx',
  'core/form/inputs/PortableText/object/Annotation.tsx',
  'core/form/inputs/PortableText/object/BlockObject.tsx',
  'core/form/inputs/PortableText/object/InlineObject.tsx',
  'core/form/inputs/PortableText/object/Plugins.tsx',
  'core/form/inputs/PortableText/text/Decorator.tsx',
  'core/form/inputs/PortableText/text/ListItem.tsx',
  'core/form/inputs/PortableText/text/Style.tsx',
  'core/form/inputs/PortableText/text/TextBlock.tsx',
  'media-library/island-runtime/islandRuntime.tsx',
  'presentation/preview/PreviewHeader.tsx',
]

function sourceFiles(): string[] {
  return readdirSync(SRC_ROOT, {recursive: true, withFileTypes: true})
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .filter(
      (file) =>
        !/\.(test|stories|test-d)\.tsx?$/.test(file) &&
        !file.includes('__tests__') &&
        !file.includes(`${join(SRC_ROOT, '_exports')}`),
    )
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

/**
 * Matches runtime assignments of a `renderDefault` property (`renderDefault: fn` or
 * `renderDefault={fn}`) while ignoring TypeScript interface/type signatures like
 * `renderDefault: (props: Foo) => React.JSX.Element`.
 */
const RUNTIME_RENDER_DEFAULT_RE = /\brenderDefault\s*(?:=\s*\{|:\s*(?!\s*\([^)]*\)\s*=>))/

const testSchema = createSchema({
  name: 'test',
  types: [
    defineType({
      name: 'testDoc',
      type: 'document',
      fields: [
        defineField({name: 'title', type: 'string'}),
        defineField({
          name: 'customObj',
          type: 'object',
          fields: [defineField({name: 'label', type: 'string'})],
        }),
      ],
    }),
  ],
})

const testObjectSchemaType = testSchema.get('testDoc') as ObjectSchemaType
const testStringSchemaType = testObjectSchemaType.fields[0].type

const baseBlockProps: BlockProps = {
  __unstable_floatingBoundary: null,
  __unstable_referenceBoundary: null,
  __unstable_referenceElement: null,
  changed: false,
  children: null,
  focused: false,
  // oxlint-disable-next-line no-deprecated -- required by BlockProps
  markers: [],
  onClose: vi.fn(),
  onOpen: vi.fn(),
  onPathFocus: vi.fn(),
  onRemove: vi.fn(),
  open: false,
  parentSchemaType: testObjectSchemaType,
  path: [{_key: 'block-1'}],
  presence: [],
  readOnly: false,
  renderDefault: () => <span />,
  renderField: vi.fn(),
  renderInput: vi.fn(),
  renderItem: vi.fn(),
  renderPreview: vi.fn(() => <span />),
  schemaType: testObjectSchemaType,
  selected: false,
  validation: [],
  value: {_type: 'testDoc', _key: 'block-1'},
}

const baseAnnotationProps: BlockAnnotationProps = {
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
  parentSchemaType: testObjectSchemaType,
  path: [{_key: 'ann-1'}],
  presence: [],
  readOnly: false,
  renderDefault: DefaultAnnotationComponent,
  renderField: vi.fn(),
  renderInput: vi.fn(),
  renderItem: vi.fn(),
  renderPreview: vi.fn(() => <span />),
  schemaType: testObjectSchemaType,
  selected: false,
  textElement: <span>text</span>,
  validation: [],
  value: {_type: 'testDoc', _key: 'ann-1'},
}

const basePluginsProps: Omit<PortableTextPluginsProps, 'renderDefault'> = {
  plugins: {
    markdown: {},
    pasteLink: {},
    typography: {},
    table: {},
  },
}

describe('renderDefault callbacks are hook-free at the call boundary', () => {
  it('tracks every production site in packages/sanity/src that supplies renderDefault', () => {
    const found = sourceFiles()
      .filter((file) => RUNTIME_RENDER_DEFAULT_RE.test(stripComments(readFileSync(file, 'utf8'))))
      .map((file) => relative(SRC_ROOT, file))
      .toSorted()

    expect(found).toEqual(AUDITED_RENDER_DEFAULT_SITES)
  })

  it('allows calling Portable Text default object and plugin renderDefault callbacks outside React', () => {
    // Calling outside any React render means the hook dispatcher is null; any hook call throws.
    expect(isValidElement(DefaultAnnotationComponent(baseAnnotationProps))).toBe(true)
    expect(isValidElement(DefaultBlockObjectComponent(baseBlockProps))).toBe(true)
    expect(isValidElement(DefaultInlineObjectComponent(baseBlockProps))).toBe(true)
    expect(isValidElement(DefaultPortableTextPluginsComponent(basePluginsProps))).toBe(true)
    expect(isValidElement(DefaultTextBlockComponent(baseBlockProps))).toBe(true)
  })

  it('allows calling ListItem and Style renderDefault callbacks outside React', () => {
    let capturedListItemRenderDefault: BlockListItemProps['renderDefault'] | undefined
    let capturedListItemProps: BlockListItemProps | undefined
    function CaptureListItem(props: BlockListItemProps) {
      capturedListItemRenderDefault = props.renderDefault
      capturedListItemProps = props
      return <>{props.children}</>
    }

    render(
      <ListItem
        block={{_type: 'block', _key: 'b1', children: [], listItem: 'bullet', level: 1}}
        focused={false}
        selected={false}
        sanitySchemaType={{title: 'Bullet', value: 'bullet', component: CaptureListItem}}
      >
        <span>item</span>
      </ListItem>,
    )

    expect(capturedListItemRenderDefault).toBeTypeOf('function')
    expect(isValidElement(capturedListItemRenderDefault!(capturedListItemProps!))).toBe(true)

    let capturedStyleRenderDefault: BlockStyleProps['renderDefault'] | undefined
    let capturedStyleProps: BlockStyleProps | undefined
    function CaptureStyle(props: BlockStyleProps) {
      capturedStyleRenderDefault = props.renderDefault
      capturedStyleProps = props
      return <>{props.children}</>
    }

    render(
      <Style
        block={{_type: 'block', _key: 'b2', children: [], style: 'normal'}}
        focused={false}
        selected={false}
        sanitySchemaType={{title: 'Normal', value: 'normal', component: CaptureStyle}}
      >
        <span>styled</span>
      </Style>,
    )

    expect(capturedStyleRenderDefault).toBeTypeOf('function')
    expect(isValidElement(capturedStyleRenderDefault!(capturedStyleProps!))).toBe(true)
  })

  it('allows calling useMiddlewareComponents renderDefault callbacks outside React', async () => {
    let capturedOuterRenderDefault: ToolMenuProps['renderDefault'] | undefined
    let capturedOuterProps: ToolMenuProps | undefined
    let capturedInnerRenderDefault: ToolMenuProps['renderDefault'] | undefined
    let capturedInnerProps: ToolMenuProps | undefined

    function OuterMiddleware(props: ToolMenuProps) {
      capturedOuterRenderDefault = props.renderDefault
      capturedOuterProps = props
      return props.renderDefault(props)
    }

    function InnerMiddleware(props: ToolMenuProps) {
      capturedInnerRenderDefault = props.renderDefault
      capturedInnerProps = props
      return props.renderDefault(props)
    }

    function DefaultLeaf({context}: Omit<ToolMenuProps, 'renderDefault'>) {
      return <span>{context}</span>
    }

    function pickToolMenu(plugin: PluginOptions) {
      return plugin.studio?.components?.toolMenu as ComponentType<
        Omit<ToolMenuProps, 'renderDefault'>
      >
    }

    function Harness() {
      const Composed = useMiddlewareComponents({
        defaultComponent: DefaultLeaf,
        pick: pickToolMenu,
      })
      return (
        <Composed
          activeToolName="test"
          closeSidebar={vi.fn()}
          context="topbar"
          isSidebarOpen={false}
          tools={[]}
        />
      )
    }

    const config: Partial<SingleWorkspace> = {
      name: 'default',
      projectId: 'test',
      dataset: 'test',
      schema: {types: []},
      plugins: [
        {
          name: 'inner-plugin',
          studio: {components: {toolMenu: InnerMiddleware}},
        },
      ],
      studio: {components: {toolMenu: OuterMiddleware}},
    }

    const TestProvider = await createTestProvider({config})
    render(
      <TestProvider>
        <Harness />
      </TestProvider>,
    )

    expect(capturedOuterRenderDefault).toBeTypeOf('function')
    expect(capturedInnerRenderDefault).toBeTypeOf('function')
    expect(isValidElement(capturedOuterRenderDefault!(capturedOuterProps!))).toBe(true)
    expect(isValidElement(capturedInnerRenderDefault!(capturedInnerProps!))).toBe(true)
  })

  it('allows calling useResolveDefaultComponent renderDefault callbacks outside React for every form resolver', () => {
    const resolvers: Array<{
      name: string
      resolver: (schemaType: SchemaType) => ComponentType<any>
      schemaType: SchemaType
      componentKey: 'input' | 'field' | 'item' | 'preview' | 'block' | 'inlineBlock' | 'annotation'
    }> = [
      {
        name: 'input',
        resolver: defaultResolveInputComponent,
        schemaType: testStringSchemaType,
        componentKey: 'input',
      },
      {
        name: 'field',
        resolver: defaultResolveFieldComponent,
        schemaType: testStringSchemaType,
        componentKey: 'field',
      },
      {
        name: 'item',
        resolver: defaultResolveItemComponent,
        schemaType: testObjectSchemaType,
        componentKey: 'item',
      },
      {
        name: 'preview',
        resolver: defaultResolvePreviewComponent,
        schemaType: testObjectSchemaType,
        componentKey: 'preview',
      },
      {
        name: 'block',
        resolver: defaultResolveBlockComponent,
        schemaType: testObjectSchemaType,
        componentKey: 'block',
      },
      {
        name: 'inlineBlock',
        resolver: defaultResolveInlineBlockComponent,
        schemaType: testObjectSchemaType,
        componentKey: 'inlineBlock',
      },
      {
        name: 'annotation',
        resolver: defaultResolveAnnotationComponent,
        schemaType: testObjectSchemaType,
        componentKey: 'annotation',
      },
    ]

    for (const {name, resolver, schemaType, componentKey} of resolvers) {
      let capturedRenderDefault: ((props: any) => React.JSX.Element) | undefined
      let capturedProps: any

      function CaptureCustom(props: any) {
        capturedRenderDefault = props.renderDefault
        capturedProps = props
        return <span data-testid={`capture-${name}`} />
      }

      const customSchemaType: SchemaType = {
        ...schemaType,
        components: {[componentKey]: CaptureCustom},
      }

      function Harness() {
        return useResolveDefaultComponent({
          componentProps: {schemaType: customSchemaType},
          componentResolver: resolver,
        })
      }

      render(<Harness />)

      expect(capturedRenderDefault, `${name} renderDefault`).toBeTypeOf('function')
      expect(isValidElement(capturedRenderDefault!(capturedProps)), `${name} element`).toBe(true)
    }
  })

  it('allows calling PreviewHeader renderDefault callback outside React', async () => {
    let capturedRenderDefault: PreviewHeaderProps['renderDefault'] | undefined
    let capturedProps: PreviewHeaderProps | undefined

    function CaptureHeader(props: PreviewHeaderProps) {
      capturedRenderDefault = props.renderDefault
      capturedProps = props
      return <div data-testid="custom-header" />
    }

    const TestProvider = await createTestProvider()
    render(
      <TestProvider>
        <PreviewHeader
          {...({options: {component: CaptureHeader}} as Parameters<typeof PreviewHeader>[0])}
        />
      </TestProvider>,
    )

    expect(capturedRenderDefault).toBeTypeOf('function')
    expect(isValidElement(capturedRenderDefault!(capturedProps!))).toBe(true)
  })
})
