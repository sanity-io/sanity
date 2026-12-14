import {act, render, screen} from '@testing-library/react'
import {Suspense, use} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {Dialog} from '..'

// The studio's translations load on demand: until they have, `useTranslation` suspends
const {pending} = vi.hoisted(() => ({pending: new Promise<never>(() => {})}))

vi.mock('../../../core/i18n/hooks/useTranslation', () => ({
  useTranslation: () => {
    use(pending)
    return {t: (key: string) => key}
  },
}))

describe('Dialog close button', () => {
  it('shows a dialog whose close button has a label before the translations have loaded', async () => {
    // oxlint-disable-next-line testing-library/no-unnecessary-act -- the dialog suspends during mount, and React only resumes work that suspended inside an awaited async `act`
    await act(async () => {
      render(
        <Suspense fallback={<div data-testid="fallback" />}>
          <Dialog closeButtonLabel="Close" header="Title" id="dialog" onClose={() => {}}>
            Body
          </Dialog>
        </Suspense>,
      )
    })

    expect(screen.queryByTestId('fallback')).not.toBeInTheDocument()
    expect(screen.getByRole('button', {hidden: true, name: 'Close'})).toBeInTheDocument()
  })

  it('waits for the translations to name a close button without a label', async () => {
    // oxlint-disable-next-line testing-library/no-unnecessary-act -- the dialog suspends during mount, and React only resumes work that suspended inside an awaited async `act`
    await act(async () => {
      render(
        <Suspense fallback={<div data-testid="fallback" />}>
          <Dialog header="Title" id="dialog" onClose={() => {}}>
            Body
          </Dialog>
        </Suspense>,
      )
    })

    expect(screen.getByTestId('fallback')).toBeInTheDocument()
  })
})
