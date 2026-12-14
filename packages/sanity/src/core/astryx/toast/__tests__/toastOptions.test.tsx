import {render, screen} from '@testing-library/react'
import {describe, expect, test, vi} from 'vitest'

import {DEFAULT_DURATION, getDuration, StudioToastBody, toToastOptions} from '../toastOptions'

const noop = () => {}

describe('toToastOptions', () => {
  test('maps error to an error toast', () => {
    expect(toToastOptions({status: 'error', title: 'x'}, 'id', noop).type).toBe('error')
  })

  test.each(['warning', 'success', 'info', undefined] as const)(
    'maps status %s to an info toast',
    (status) => {
      expect(toToastOptions({status, title: 'x'}, 'id', noop).type).toBe('info')
    },
  )

  test('uses the id as the unique id and overwrites a visible toast with it', () => {
    const options = toToastOptions({title: 'x'}, 'save-toast', noop)

    expect(options.uniqueID).toBe('save-toast')
    expect(options.collisionBehavior).toBe('overwrite')
  })

  test('auto-hides after five seconds by default, for every status', () => {
    for (const status of ['error', 'warning', 'success', 'info', undefined] as const) {
      const options = toToastOptions({status}, 'id', noop)

      expect(options.isAutoHide).toBe(true)
      expect(options.autoHideDuration).toBe(5000)
    }
  })

  test('auto-hides after the given duration', () => {
    const options = toToastOptions({duration: 12_000}, 'id', noop)

    expect(options.isAutoHide).toBe(true)
    expect(options.autoHideDuration).toBe(12_000)
  })

  test.each([Infinity, 3e9])('a duration of %d never auto-hides', (duration) => {
    const options = toToastOptions({duration}, 'id', noop)

    expect(options.isAutoHide).toBe(false)
    expect(options.autoHideDuration).toBeUndefined()
  })

  test('a duration of 0 is the default duration', () => {
    expect(getDuration({duration: 0})).toBe(DEFAULT_DURATION)
    expect(getDuration({})).toBe(DEFAULT_DURATION)
  })

  test('a closable toast keeps the Astryx layout and its close button', () => {
    expect(toToastOptions({closable: true}, 'id', noop).renderContent).toBeUndefined()
  })

  test('a toast that is not closable renders its own content, without a close button', () => {
    const options = toToastOptions({title: 'x'}, 'id', noop)

    expect(options.renderContent).toBeTypeOf('function')
    render(
      <div>
        {options.renderContent?.({
          body: 'the body',
          endContent: undefined,
          type: 'info',
          isAutoHide: true,
          autoHideDuration: 5000,
          dismiss: noop,
        })}
      </div>,
    )
    expect(screen.getByText('the body')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })

  test('passes the hide callback through', () => {
    const onHide = vi.fn()
    toToastOptions({}, 'id', onHide).onHide?.('auto')

    expect(onHide).toHaveBeenCalledWith('auto')
  })
})

describe('StudioToastBody', () => {
  test('renders the title and the description', () => {
    render(<StudioToastBody title="Saved" description="All changes are published" />)

    expect(screen.getByText('Saved')).toBeInTheDocument()
    expect(screen.getByText('All changes are published')).toBeInTheDocument()
  })

  test('renders only what is given', () => {
    const {container} = render(<StudioToastBody description="Only a description" />)

    expect(container.querySelectorAll('span span')).toHaveLength(1)
    expect(screen.getByText('Only a description')).toBeInTheDocument()
  })

  test('renders react nodes', () => {
    render(<StudioToastBody title={<em>emphasised</em>} />)

    expect(screen.getByText('emphasised').tagName).toBe('EM')
  })
})
