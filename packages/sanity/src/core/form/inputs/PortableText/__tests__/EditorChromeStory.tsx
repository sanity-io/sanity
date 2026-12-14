import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {EditorProvider} from '@portabletext/editor'
import {sanitySchemaToPortableTextSchema} from '@portabletext/sanity-bridge'
import {
  type ArraySchemaType,
  defineArrayMember,
  defineField,
  defineType,
  type ObjectSchemaType,
  type PortableTextBlock,
} from '@sanity/types'
import noop from 'lodash-es/noop.js'
import {useMemo, useState} from 'react'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {PortalProvider, StudioCard, usePortal} from '../../../../astryx'
import {NativeTextField} from '../../../../form/inputs/common/nativeControls'
import {useSchema} from '../../../../hooks/useSchema'
import {PortableTextMemberSchemaTypesProvider} from '../contexts/PortableTextMemberSchemaTypes'
import {styles as editorStyles} from '../Editor.styles'
import {type PortableTextInputHotkeys} from '../hooks/useHotKeys'
import {PopoverEditDialog} from '../object/modals/PopoverModal'
import {Toolbar} from '../toolbar/Toolbar'

const SCHEMA_TYPES = [
  defineType({
    type: 'document',
    name: 'test',
    title: 'Test',
    fields: [
      defineField({
        type: 'array',
        name: 'body',
        title: 'Body',
        of: [
          defineArrayMember({
            type: 'block',
            of: [
              defineArrayMember({
                type: 'object',
                name: 'inlineNote',
                title: 'Inline note',
                fields: [defineField({type: 'string', name: 'text', title: 'Text'})],
              }),
            ],
          }),
          defineArrayMember({type: 'image', name: 'image', title: 'Image'}),
        ],
      }),
    ],
  }),
]

const NO_HOTKEYS: PortableTextInputHotkeys = {}

function Toolbars({schemaType}: {schemaType: ArraySchemaType<PortableTextBlock>}) {
  const initialConfig = useMemo(
    () => ({schemaDefinition: sanitySchemaToPortableTextSchema(schemaType)}),
    [schemaType],
  )

  return (
    <PortableTextMemberSchemaTypesProvider schemaType={schemaType}>
      <EditorProvider initialConfig={initialConfig}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label" weight="medium">
              toolbar (wide)
            </Text>
            <StudioCard border radius={1}>
              <StudioCard shadow={1} xstyle={editorStyles.toolbarCard}>
                <Toolbar
                  collapsible
                  hotkeys={NO_HOTKEYS}
                  isFullscreen={false}
                  onMemberOpen={noop}
                  onToggleFullscreen={noop}
                />
              </StudioCard>
            </StudioCard>
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label" weight="medium">
              toolbar collapsed below 400px
            </Text>
            <div style={{maxWidth: 360}}>
              <StudioCard border radius={1}>
                <StudioCard shadow={1} xstyle={editorStyles.toolbarCard}>
                  <Toolbar
                    collapsible
                    hotkeys={NO_HOTKEYS}
                    isFullscreen={false}
                    onMemberOpen={noop}
                    onToggleFullscreen={noop}
                  />
                </StudioCard>
              </StudioCard>
            </div>
          </VStack>
        </VStack>
      </EditorProvider>
    </PortableTextMemberSchemaTypesProvider>
  )
}

function PopoverModal() {
  const [boundaryElement, setBoundaryElement] = useState<HTMLDivElement | null>(null)
  const [referenceElement, setReferenceElement] = useState<HTMLDivElement | null>(null)
  // The dialog targets the named `default` portal the editor's Compositor registers.
  const portal = usePortal()
  const portalElements = useMemo(() => ({default: portal.element}), [portal.element])

  return (
    <PortalProvider __unstable_elements={portalElements} element={portal.element}>
      <div ref={setBoundaryElement} style={{minHeight: 320, position: 'relative'}}>
        <StudioCard border padding={3} radius={2} ref={setReferenceElement} style={{maxWidth: 240}}>
          <Text as="div" color="inherit" hasCapsize type="supporting">
            Image block
          </Text>
        </StudioCard>
        {referenceElement && (
          <PopoverEditDialog
            floatingBoundary={boundaryElement}
            onClose={noop}
            referenceBoundary={boundaryElement}
            referenceElement={referenceElement}
            title="Edit Image"
          >
            <VStack gap={4}>
              <VStack gap={2}>
                <Text as="div" color="inherit" hasCapsize type="label" weight="medium">
                  Alternative text
                </Text>
                <NativeTextField defaultValue="A mountain lake at dawn" />
              </VStack>
              <VStack gap={2}>
                <Text as="div" color="inherit" hasCapsize type="label" weight="medium">
                  Caption
                </Text>
                <NativeTextField defaultValue="" />
              </VStack>
            </VStack>
          </PopoverEditDialog>
        )}
      </div>
    </PortalProvider>
  )
}

function EditorChrome() {
  const schema = useSchema()
  const documentType = schema.get('test') as ObjectSchemaType
  const schemaType = documentType.fields[0].type as ArraySchemaType<PortableTextBlock>

  return (
    <StudioCard padding={4} style={{maxWidth: 640}}>
      <VStack gap={5}>
        <Toolbars schemaType={schemaType} />
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label" weight="medium">
            popover edit dialog
          </Text>
          <PopoverModal />
        </VStack>
      </VStack>
    </StudioCard>
  )
}

/**
 * Chromatic sentinel for Portable Text editor chrome after the ui5 Flex
 * migration, rendered without the form builder. The toolbar mounts inside a
 * bare `EditorProvider` with no editable, so it shows its blurred (disabled)
 * state: once at full width and once in a 360px column where `collapsible`
 * gives the block style select the remaining width and folds the action and
 * insert menus. The popover edit dialog is a full-height flex column whose
 * header pins the title next to the close button above the scrolling body.
 */
export function EditorChromeStory() {
  return (
    <TestWrapper schemaTypes={SCHEMA_TYPES}>
      <EditorChrome />
    </TestWrapper>
  )
}
