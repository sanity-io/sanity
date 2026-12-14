import {act, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {type ReactNode, useEffect} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {ToastProvider} from '../ToastProvider'
import {type ToastContextValue, useToast} from '../useToast'

function Pusher({onToast}: {onToast: (toast: ToastContextValue) => void}) {
  const toast = useToast()
  useEffect(() => {
    onToast(toast)
  }, [onToast, toast])
  return null
}

function renderToasts(children?: ReactNode) {
  const pushes: ToastContextValue[] = []
  const result = render(
    <ToastProvider>
      <Pusher onToast={(value) => pushes.push(value)} />
      {children}
    </ToastProvider>,
  )
  return {...result, pushes}
}

function getToast(title: string) {
  return screen.getAllByText(title)[0].closest('[data-ui="Toast"]')
}

function Greeting() {
  return <span>Hello</span>
}

describe('ToastProvider', () => {
  it('shows a pushed toast with its title and description', async () => {
    const {pushes} = renderToasts()

    await act(async () => {
      pushes[0].push({title: 'Published', description: 'The document is live'})
    })

    expect(getToast('Published')).toBeInTheDocument()
    expect(screen.getAllByText('The document is live').length).toBeGreaterThan(0)
  })

  it('does not announce a component description or title as [object Object]', async () => {
    const {pushes} = renderToasts()

    await act(async () => {
      pushes[0].push({
        status: 'warning',
        title: 'Heads up',
        description: <Greeting />,
        duration: Infinity,
      })
      pushes[0].push({status: 'error', title: <Greeting />, duration: Infinity})
    })

    expect(screen.getAllByText('Hello').length).toBeGreaterThan(0)
    expect(document.body.textContent).not.toContain('[object Object]')
    expect(document.body.innerHTML).not.toContain('[object Object]')
  })

  it.each([
    ['error', 'critical'],
    ['warning', 'caution'],
    ['success', 'positive'],
    ['info', 'neutral'],
  ] as const)('maps the %s status to the %s tone', async (status, tone) => {
    const {pushes} = renderToasts()

    await act(async () => {
      pushes[0].push({status, title: `A ${status} toast`})
    })

    expect(getToast(`A ${status} toast`)).toHaveClass(`sui-tone-${tone}`)
  })

  it('renders a node description and names the toast with the text of a node title', async () => {
    const {pushes} = renderToasts()

    await act(async () => {
      pushes[0].push({
        title: <em>Rich title</em>,
        description: <strong data-testid="rich-description">Rich description</strong>,
        duration: Infinity,
      })
    })

    expect(screen.getByTestId('rich-description')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: 'Dismiss: Rich title', hidden: true}),
    ).toBeInTheDocument()
  })

  it('keeps a component title as a node, so it renders its own text', async () => {
    function ReleaseTitle() {
      return <span data-testid="component-title">Release published</span>
    }
    const {pushes} = renderToasts()

    await act(async () => {
      pushes[0].push({title: <ReleaseTitle />})
    })

    expect(screen.getAllByTestId('component-title')[0]).toHaveTextContent('Release published')
  })

  it('updates the toast that has the same id', async () => {
    const {pushes} = renderToasts()

    await act(async () => {
      pushes[0].push({id: 'upload', title: 'Uploading'})
    })
    await act(async () => {
      pushes[0].push({id: 'upload', status: 'success', title: 'Uploaded'})
    })

    expect(screen.queryAllByText('Uploading')).toHaveLength(0)
    expect(getToast('Uploaded')).toBeInTheDocument()
  })

  it('calls onClose when the toast is dismissed', async () => {
    const onClose = vi.fn()
    const {pushes} = renderToasts()

    await act(async () => {
      pushes[0].push({title: 'Dismiss me', duration: Infinity, onClose})
    })
    await userEvent.click(screen.getByRole('button', {name: 'Dismiss: Dismiss me', hidden: true}))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('keeps one push function while toasts come and go', async () => {
    const {pushes} = renderToasts()

    await act(async () => {
      pushes[0].push({title: 'First'})
    })
    await act(async () => {
      pushes[0].push({title: 'Second'})
    })

    expect(new Set(pushes).size).toBe(1)
  })

  it('throws outside of a ToastProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => render(<Pusher onToast={() => undefined} />)).toThrow(
      'useToast(): missing context value',
    )
  })
})
