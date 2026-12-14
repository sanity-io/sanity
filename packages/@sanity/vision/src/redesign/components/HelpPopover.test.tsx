import {act, cleanup, fireEvent, render, screen, within} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {HelpPopover, type HelpPopoverProps} from './HelpPopover'

vi.mock('sanity', () => ({
  useColorSchemeValue: () => 'light',
  defineLocalesResources: (_namespace: string, resources: unknown) => resources,
}))
vi.mock('sanity/i18n', () => ({
  defineLocaleResourceBundle: (bundle: unknown) => bundle,
  useTranslation: () => ({t: (key: string) => key}),
}))

vi.stubGlobal(
  'matchMedia',
  vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
)

function renderHelp(props: Partial<HelpPopoverProps> = {}) {
  render(
    <>
      <button data-testid="elsewhere" type="button">
        Elsewhere
      </button>
      <HelpPopover
        content={['First paragraph', 'Second paragraph']}
        label="About the thing"
        testId="help"
        {...props}
      />
    </>,
  )
}

const button = () => screen.getByTestId('help')
const isOpen = () => button().getAttribute('aria-expanded') === 'true'

// A press focuses the button, and the popover reveals its content in the task after the toggle
async function open() {
  await act(async () => {
    button().focus()
    fireEvent.pointerDown(button())
    fireEvent.click(button())
    await new Promise((resolve) => setTimeout(resolve, 50))
  })
  return screen.getByRole('dialog')
}

describe('HelpPopover', () => {
  afterEach(() => cleanup())

  it('opens a dialog with the heading, the paragraphs and a docs link on click', async () => {
    renderHelp({docsUrl: 'https://www.sanity.io/docs/example', title: 'The thing'})
    expect(button().getAttribute('aria-label')).toBe('About the thing')
    expect(isOpen()).toBe(false)

    const dialog = await open()
    expect(isOpen()).toBe(true)
    expect(dialog.getAttribute('aria-label')).toBe('The thing')
    expect(within(dialog).getByText('The thing')).toBeTruthy()
    expect(within(dialog).getByText('First paragraph')).toBeTruthy()
    expect(within(dialog).getByText('Second paragraph')).toBeTruthy()
    const docs = within(dialog).getByTestId('help-docs')
    expect(docs.getAttribute('href')).toBe('https://www.sanity.io/docs/example')
    expect(docs.getAttribute('target')).toBe('_blank')
    expect(docs.textContent).toContain('vision.help.read-docs →')
    // Focus moves into the dialog, so Tab reaches its link
    expect(dialog.contains(document.activeElement)).toBe(true)
  })

  it('is headed by its label without a title, and links no docs without a docs URL', async () => {
    renderHelp()
    const dialog = await open()
    expect(within(dialog).getByText('About the thing')).toBeTruthy()
    expect(within(dialog).queryByTestId('help-docs')).toBeNull()
  })

  it('closes on Escape and gives focus back to the button', async () => {
    renderHelp()
    const dialog = await open()
    await act(async () => {
      fireEvent.keyDown(dialog, {key: 'Escape'})
      // The popover closes and hands the focus back in the task after the key
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
    expect(isOpen()).toBe(false)
    expect(document.activeElement).toBe(button())
  })

  it('takes focus again when it opens a second time', async () => {
    renderHelp()
    const dialog = await open()
    await act(async () => {
      fireEvent.keyDown(dialog, {key: 'Escape'})
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
    expect(document.activeElement).toBe(button())

    const reopened = await open()
    expect(reopened.contains(document.activeElement)).toBe(true)
  })

  it('closes on a click outside, and stays open on a click inside', async () => {
    renderHelp()
    const dialog = await open()
    await act(async () => {
      fireEvent.pointerDown(within(dialog).getByText('First paragraph'))
    })
    expect(isOpen()).toBe(true)
    await act(async () => {
      fireEvent.pointerDown(screen.getByTestId('elsewhere'))
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
    expect(isOpen()).toBe(false)
  })

  it('closes when its button is pressed again', async () => {
    renderHelp()
    await open()
    await act(async () => {
      fireEvent.pointerDown(button())
      fireEvent.click(button())
    })
    expect(isOpen()).toBe(false)
  })
})
