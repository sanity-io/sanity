import {type PortableTextEditor} from '@portabletext/editor'
import {defineArrayMember, defineField, defineType} from '@sanity/types'
import {createContext, use, useMemo} from 'react'
import {type EditorChange, type InputProps, type PortableTextInputProps} from 'sanity'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestForm} from '../../../../../../test/browser/TestForm'
import {testHelpers} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'

interface InputHarnessProps {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  editorRef?: React.Ref<PortableTextEditor | null>
  ptInputProps?: Partial<PortableTextInputProps>
}

const InputHarnessContext = createContext<InputHarnessProps>({})

function PTInputWithEditorRef(inputProps: InputProps) {
  const {editorRef, ptInputProps} = use(InputHarnessContext)
  const editorProps = {
    ...inputProps,
    ...ptInputProps,
    editorRef,
  } as PortableTextInputProps
  return <div data-testid="pt-input-with-editor-ref">{inputProps.renderDefault(editorProps)}</div>
}

const schemaTypes = [
  defineType({
    type: 'document',
    name: 'test',
    title: 'Test',
    fields: [
      defineField({
        type: 'array',
        name: 'body',
        of: [
          defineArrayMember({
            type: 'block',
          }),
        ],
        components: {
          input: PTInputWithEditorRef,
        },
      }),
    ],
  }),
]

function InputHarness(props: InputHarnessProps) {
  const {editorRef, ptInputProps} = props
  const contextValue = useMemo(() => ({editorRef, ptInputProps}), [editorRef, ptInputProps])

  return (
    <InputHarnessContext.Provider value={contextValue}>
      <TestWrapper schemaTypes={schemaTypes}>
        <TestForm />
      </TestWrapper>
    </InputHarnessContext.Provider>
  )
}

describe('Portable Text Input', () => {
  describe('Activation', () => {
    it('Show call to action on focus', async () => {
      void render(<InputHarness ptInputProps={{initialActive: false}} />)
      const $portableTextInput = page.getByTestId('field-body')
      const $activeOverlay = $portableTextInput.getByTestId('activate-overlay')

      // Wait for the overlay to mount before reaching for the raw element
      await expect.element($activeOverlay).toBeVisible()

      // Assertion: Show correct text on keyboard focus
      await $activeOverlay.element().focus()
      await expect.element($activeOverlay).toMatchTextContent('Click or press space to activate')
    })

    it('Show call to action on hover', async () => {
      void render(<InputHarness ptInputProps={{initialActive: false}} />)
      const $portableTextInput = page.getByTestId('field-body')
      const $activeOverlay = $portableTextInput.getByTestId('activate-overlay')

      // Assertion: Show correct text on pointer hover
      await userEvent.hover($activeOverlay)
      await expect.element($activeOverlay).toMatchTextContent('Click to activate')
    })

    it("Immediately activate on mount when 'initialActive' is true", async () => {
      void render(<InputHarness ptInputProps={{initialActive: true}} />)

      const $portableTextInput = page.getByTestId('field-body')
      const $activeOverlay = $portableTextInput.getByTestId('activate-overlay')
      await expect.element($activeOverlay).not.toBeInTheDocument()
    })

    it("Immediately activate on mount when 'initialActive' is unset", async () => {
      void render(<InputHarness />)

      const $portableTextInput = page.getByTestId('field-body')
      const $activeOverlay = $portableTextInput.getByTestId('activate-overlay')
      await expect.element($activeOverlay).not.toBeInTheDocument()
    })
  })

  describe('Placeholder', () => {
    it('Displays placeholder text and removes it when typed into', async () => {
      void render(<InputHarness />)
      const {getFocusedPortableTextEditor, insertPortableText, settleChromaticEndState} =
        testHelpers()
      const $pte = await getFocusedPortableTextEditor('field-body')
      // Scope to the field rather than the textbox locator: the placeholder
      // lives inside the contenteditable, where the role-based locator doesn't
      // resolve reliably in vitest-browser.
      const $placeholder = page.getByTestId('field-body').getByTestId('pt-input-placeholder')
      // Assertion: placeholder is there
      await expect.element($placeholder).toBeVisible()
      await expect.element($placeholder).toMatchTextContent('Empty')
      // Write some text
      await insertPortableText('Hello there', $pte)
      // Assertion: placeholder was removed
      await expect.element($placeholder).not.toBeInTheDocument()
      await expect.element($pte).toMatchTextContent('Hello there')
      // Keep focus and force Normal — blurring flipped Normal ↔ No style between
      // identical-code Chromatic captures (focus-ring avoidance is handled by
      // settle parking the pointer instead).
      await settleChromaticEndState({
        styleSelectText: /^Normal$/,
        styleSelectRoot: '[data-testid="field-body"]',
      })
    })
  })

  describe('Editor Ref', () => {
    it('Editor can be controlled from outside the Input using the editorRef prop', async () => {
      const {getFocusedPortableTextEditor, settleChromaticEndState} = testHelpers()
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      let editorIstance: PortableTextEditor | undefined
      void render(
        <InputHarness
          editorRef={(editor) => {
            if (editor) {
              editorIstance = editor
            }
          }}
        />,
      )
      await getFocusedPortableTextEditor('field-body')
      // If the ref has .schemaTypes.block, it means the editorRef was set correctly
      expect(editorIstance?.schemaTypes.block).toBeDefined()
      // Same empty-editor CollapseMenu race as onEditorChange: wait for Normal
      // + inline Strong/Italic before Chromatic archives.
      await settleChromaticEndState({
        styleSelectText: /^Normal$/,
        styleSelectRoot: '[data-testid="field-body"]',
      })
    })
  })

  describe('onEditorChange', () => {
    it('Supports own handler of editor changes through props', async () => {
      const {getFocusedPortableTextEditor, settleChromaticEndState} = testHelpers()
      const changes: EditorChange[] = []
      const pushChange = (change: EditorChange) => changes.push(change)
      void render(<InputHarness ptInputProps={{onEditorChange: pushChange}} />)
      await getFocusedPortableTextEditor('field-body')
      expect(changes.length).toBeGreaterThan(0)
      // Empty caret reports "Normal"; CollapseMenu must finish measuring so
      // Strong/Italic are inline rather than overflow "..." before Chromatic.
      await settleChromaticEndState({
        styleSelectText: /^Normal$/,
        styleSelectRoot: '[data-testid="field-body"]',
      })
    })
  })

  describe('Fullscreen', () => {
    it('Input is rendered as fullscreen', async () => {
      void render(<InputHarness ptInputProps={{initialFullscreen: true}} />)
      // Assertion: data-fullscreen attribute must be correctly set. Use a
      // retrying locator + attribute matcher instead of an eager querySelector
      // (which returns null before the editor mounts and throws).
      const $editor = page.getByTestId('pt-editor')
      await expect.element($editor).toBeVisible()
      await expect.element($editor).toHaveAttribute('data-fullscreen', 'true')
    })
  })

  describe('Stable CSS hooks', () => {
    it('Renders stable data-sanity-portable-text-* attributes on editor elements', async () => {
      void render(<InputHarness />)
      const $field = page.getByTestId('field-body')
      const $editor = $field.getByTestId('pt-editor')
      const $toolbar = $field.getByTestId('pt-editor__toolbar-card')
      const $scroller = $field.getByTestId('pt-editor__scroller')
      const $editable = $field.getByRole('textbox')

      await expect.element($editor).toHaveAttribute('data-sanity-portable-text-editor', '')
      await expect.element($toolbar).toHaveAttribute('data-sanity-portable-text-toolbar', '')
      await expect.element($scroller).toHaveAttribute('data-sanity-portable-text-scroller', '')
      await expect.element($editable).toHaveAttribute('data-sanity-portable-text-editable', '')

      const borderEl = $field.element().querySelector('[data-sanity-portable-text-border=""]')
      expect(borderEl).not.toBeNull()
      expect(borderEl?.hasAttribute('data-border')).toBe(true)
    })
  })
})
