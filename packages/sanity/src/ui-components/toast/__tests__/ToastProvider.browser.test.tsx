import {useEffect} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'

import {ToastProvider} from '../ToastProvider'
import {useToast} from '../useToast'

function PushOnMount() {
  const {push} = useToast()
  useEffect(() => {
    push({status: 'error', title: 'Could not publish', description: 'Try again later'})
    push({status: 'success', title: 'Saved', duration: Infinity})
  }, [push])
  return null
}

describe('ToastProvider', () => {
  test('stacks the toasts in the top layer, on the tone of their status', async () => {
    const screen = await render(
      <ToastProvider>
        <PushOnMount />
      </ToastProvider>,
    )

    const error = screen.getByText('Could not publish').first()
    await expect.element(error).toBeVisible()
    await expect.element(screen.getByText('Saved').first()).toBeVisible()

    const toaster = document.querySelector<HTMLElement>('[data-ui="Toaster"]')!
    expect(toaster.matches(':popover-open')).toBe(true)
    expect(document.querySelectorAll('[data-ui="Toast"]')).toHaveLength(2)
    expect(document.querySelector('[data-ui="Toast"]')).toHaveClass('sui-tone-critical')
  })
})
