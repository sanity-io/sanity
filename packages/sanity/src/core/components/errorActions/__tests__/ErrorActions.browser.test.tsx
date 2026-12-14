import {StrictMode} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {ToastProvider} from '../../../../ui-components/toast/ToastProvider'
import {ErrorActions} from '../ErrorActions'

describe('ErrorActions', () => {
  // The details dialog is part of the crash screen, which renders without a portal provider or the
  // studio locale
  it('opens the error details and closes them again, also in StrictMode', async () => {
    await render(
      <StrictMode>
        <ToastProvider>
          <ErrorActions error={new Error('Something broke')} eventId="event-1" />
        </ToastProvider>
      </StrictMode>,
    )

    await userEvent.click(page.getByRole('button', {name: 'View error details'}))

    const details = page.getByTestId('error-details')
    await expect.element(details).toBeVisible()
    expect(details.element().textContent).toContain('Something broke')
    // The dialog has to stay open: React closes it while it mounts again in StrictMode
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(document.querySelector<HTMLDialogElement>('dialog')?.open).toBe(true)

    await userEvent.click(page.getByRole('button', {name: 'Close', exact: true}).last())
    await expect.poll(() => document.querySelector('dialog')).toBeNull()
  })
})
