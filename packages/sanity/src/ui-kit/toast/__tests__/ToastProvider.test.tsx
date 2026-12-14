import {readFileSync} from 'node:fs'
import {join} from 'node:path'

import {act, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {StrictMode, useEffect} from 'react'
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {type ToastContextValue, type ToastParams, ToastProvider, useToast} from '..'
import {KitProvider} from '../../theme'

/** Hands `useToast()` to the test. */
const captured: {current: ToastContextValue | null} = {current: null}
function Capture() {
  const value = useToast()
  useEffect(() => {
    captured.current = value
  }, [value])
  return null
}

function getToast(): ToastContextValue {
  if (!captured.current) throw new Error('Capture is not mounted')
  return captured.current
}

function renderProvider(children?: React.ReactNode) {
  return render(
    <ToastProvider>
      <Capture />
      {children}
    </ToastProvider>,
  )
}

function push(params: ToastParams): string {
  let id = ''
  act(() => {
    id = getToast().push(params)
  })
  return id
}

const toasts = () => Array.from(document.querySelectorAll<HTMLElement>('[data-ui="Toast"]'))
const texts = () => toasts().map((element) => element.textContent)

describe('useToast', () => {
  test('throws outside a ToastProvider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => render(<Capture />)).toThrow('useToast(): missing context value')
    consoleError.mockRestore()
  })

  test('returns the v4 context value', () => {
    renderProvider()

    expect(getToast()).toEqual({version: 0, push: expect.any(Function)})
  })
})

describe('ToastProvider', () => {
  test('draws nothing before the first push, and loads the renderer on it', async () => {
    renderProvider()
    expect(document.querySelector('[data-ui="ToastProvider"]')).toBeNull()

    push({title: 'Hello'})

    expect(await screen.findByText('Hello')).toBeInTheDocument()
    expect(document.querySelector('[data-ui="ToastProvider"]')).not.toBeNull()
  })

  test('carries the scheme of where it is rendered and the tone of the status', async () => {
    render(
      <KitProvider scheme="dark">
        <ToastProvider>
          <Capture />
        </ToastProvider>
      </KitProvider>,
    )

    push({title: 'Oops', status: 'error'})
    await screen.findByText('Oops')

    const viewport = document.querySelector('[data-ui="ToastProvider"]')
    expect(viewport).toHaveAttribute('data-scheme', 'dark')
    const [toast] = toasts()
    expect(toast).toHaveAttribute('data-tone', 'critical')
  })

  test('renders a pushed toast with its title, description and status', async () => {
    renderProvider()

    push({title: 'Saved', description: 'The document is published', status: 'success'})

    await screen.findByText('Saved')
    const [element] = toasts()
    expect(element).toHaveTextContent('Saved')
    expect(element).toHaveTextContent('The document is published')
    expect(element).toHaveAttribute('data-status', 'success')
    expect(element).toHaveAttribute('role', 'alert')
    expect(element.closest('[data-ui="ToastProvider"]')).toBeInTheDocument()
  })

  test('renders a toast without a status as a plain status message', () => {
    renderProvider()

    push({title: 'Hello'})

    expect(toasts()[0]).toHaveAttribute('role', 'status')
    expect(toasts()[0]).not.toHaveAttribute('data-status')
  })

  test('returns the id it was given, or a new unique one', () => {
    renderProvider()

    expect(push({id: 'my-toast', title: 'A'})).toBe('my-toast')
    const first = push({title: 'B'})
    const second = push({title: 'C'})

    expect(first).not.toBe(second)
    expect(first).not.toBe('')
  })

  test('shows every pushed toast, oldest first', () => {
    renderProvider()

    for (const title of ['one', 'two', 'three', 'four', 'five']) push({title})

    expect(texts()).toEqual(['one', 'two', 'three', 'four', 'five'])
    expect(toasts().every((element) => !element.hasAttribute('inert'))).toBe(true)
  })

  test('replaces the toast of an id that is pushed again, and moves it to the end', () => {
    renderProvider()

    push({id: 'a', title: 'First title', description: 'First description', status: 'error'})
    push({id: 'b', title: 'Other'})
    push({id: 'a', title: 'Second title', status: 'success'})

    expect(texts()).toEqual(['Other', 'Second title'])
    expect(toasts()[1]).toHaveAttribute('data-status', 'success')
    expect(screen.queryByText('First description')).not.toBeInTheDocument()
  })

  test('removes the toast of an id that is pushed with the duration 0.01', async () => {
    renderProvider()
    const id = push({id: 'gone', title: 'Temporary', duration: Infinity})
    expect(texts()).toEqual(['Temporary'])

    push({id, duration: 0.01})

    await waitFor(() => expect(texts()).toEqual([]))
  })

  test('ignores removing an id that has no toast', () => {
    renderProvider()
    push({title: 'Stays'})

    push({id: 'unknown', duration: 0.01})

    expect(texts()).toEqual(['Stays'])
  })

  test('shows a close button only for a closable toast, and closing removes the toast', async () => {
    const user = userEvent.setup()
    renderProvider()
    push({id: 'plain', title: 'Plain', duration: Infinity})
    push({id: 'closable', title: 'Closable', closable: true, duration: Infinity})

    expect(screen.getAllByRole('button', {hidden: true})).toHaveLength(1)

    await user.click(screen.getByRole('button', {hidden: true}))

    await waitFor(() => expect(texts()).toEqual(['Plain']))
  })

  test('works when a child pushes while it mounts, before the provider is connected', () => {
    function PushOnMount() {
      const {push: pushToast} = useToast()
      useEffect(() => {
        pushToast({id: 'on-mount', title: 'Pushed on mount'})
      }, [pushToast])
      return null
    }

    render(
      <ToastProvider>
        <PushOnMount />
      </ToastProvider>,
    )

    expect(texts()).toEqual(['Pushed on mount'])
  })

  test('shows one toast for an id that is pushed twice by the effects of StrictMode', () => {
    function PushOnMount() {
      const {push: pushToast} = useToast()
      useEffect(() => {
        pushToast({id: 'strict', title: 'Strict'})
      }, [pushToast])
      return null
    }

    render(
      <StrictMode>
        <ToastProvider>
          <PushOnMount />
        </ToastProvider>
      </StrictMode>,
    )

    expect(texts()).toEqual(['Strict'])
  })

  test('keeps the push function stable across renders', () => {
    const {rerender} = renderProvider()
    const first = getToast().push

    rerender(
      <ToastProvider>
        <Capture />
        <p>more</p>
      </ToastProvider>,
    )

    expect(getToast().push).toBe(first)
  })
})

describe('duration', () => {
  beforeEach(() => {
    vi.useFakeTimers({shouldAdvanceTime: false})
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  async function advance(ms: number) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ms)
    })
  }

  test('closes a toast after its duration, which is 5 seconds by default', async () => {
    renderProvider()
    push({title: 'Default'})
    push({title: 'Long', duration: 10_000})

    expect(texts()).toEqual(['Default', 'Long'])
    expect(toasts()[0]).toHaveAttribute('data-has-duration')

    await advance(4_000)
    expect(texts()).toEqual(['Default', 'Long'])

    await advance(1_500)
    expect(texts()).toEqual(['Long'])

    await advance(5_000)
    expect(texts()).toEqual([])
  })

  test('restarts the countdown of a toast that is pushed again', async () => {
    renderProvider()
    push({id: 'a', title: 'Again', duration: 3_000})

    await advance(2_500)
    push({id: 'a', title: 'Again', duration: 3_000})
    await advance(2_500)
    expect(texts()).toEqual(['Again'])

    await advance(1_000)
    expect(texts()).toEqual([])
  })

  test('never closes a toast with an infinite duration, and shows no loading bar for it', async () => {
    renderProvider()
    push({title: 'Forever', duration: Infinity})
    push({title: 'Counting', duration: 60_000})

    const [forever, counting] = toasts()
    expect(forever).not.toHaveAttribute('data-has-duration')
    expect(forever.querySelector('[data-ui="ToastLoadingBar"]')).toBeNull()
    expect(counting.querySelector('[data-ui="ToastLoadingBar"]')).not.toBeNull()

    await advance(10 * 60_000)

    expect(texts()).toEqual(['Forever'])
  })

  test('treats a falsy duration as the default', async () => {
    renderProvider()
    push({title: 'Zero', duration: 0})

    await advance(4_000)
    expect(texts()).toEqual(['Zero'])

    await advance(1_500)
    expect(texts()).toEqual([])
  })

  test('does not call `onClose` of the params, like @sanity/ui', async () => {
    const onClose = vi.fn()
    renderProvider()
    push({title: 'Closing', duration: 1_000, onClose})

    await advance(2_000)

    expect(texts()).toEqual([])
    expect(onClose).not.toHaveBeenCalled()
  })
})

describe('the part of the toast that loads first', () => {
  test.each(['ToastProvider.tsx', 'toastController.ts', 'useToast.ts', 'types.ts', 'index.ts'])(
    '%s imports neither Base UI nor the renderer, but through the lazy entry',
    (file) => {
      const source = readFileSync(join(import.meta.dirname, '..', file), 'utf8')

      expect(source).not.toMatch(/from '@base-ui/)
      expect(source).not.toMatch(/from '\.\/ToastRenderer'/)
      expect(source).not.toMatch(/from '\.\.\/(?:layer|hooks)/)
      if (file === 'ToastProvider.tsx') expect(source).toContain("import('./ToastRenderer.lazy')")
    },
  )
})
