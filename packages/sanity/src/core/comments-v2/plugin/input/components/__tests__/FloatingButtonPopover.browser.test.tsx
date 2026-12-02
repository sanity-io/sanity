import {configure} from '@chromatic-com/vitest'
import noop from 'lodash-es/noop.js'
import {startTransition, useState} from 'react'
import {describe, expect, test, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {commentsUsEnglishLocaleBundle} from '../../../../i18n'
import {FloatingButtonPopover} from '../FloatingButtonPopover'

const SCHEMA_TYPES: [] = []
const I18N_BUNDLES = [commentsUsEnglishLocaleBundle]

function FloatingButtonHarness(props: {onClick: () => void}) {
  const [shown, setShown] = useState(false)
  const [reference, setReference] = useState<HTMLElement | null>(null)
  return (
    <TestWrapper i18nBundles={I18N_BUNDLES} schemaTypes={SCHEMA_TYPES}>
      {/* The input shows the button in a transition when the mouse goes up on a selection */}
      <button
        onClick={() => startTransition(() => setShown(true))}
        ref={setReference}
        type="button"
      >
        Select text
      </button>
      {shown && (
        <FloatingButtonPopover
          disabled={false}
          onClick={props.onClick}
          onClickOutside={noop}
          referenceElement={reference}
        />
      )}
    </TestWrapper>
  )
}

describe('FloatingButtonPopover', () => {
  configure({disableAutoSnapshot: true})

  test('takes a click while it fades in', async () => {
    const onClick = vi.fn()
    await render(<FloatingButtonHarness onClick={onClick} />)
    const selectText = page.getByRole('button', {name: 'Select text'})
    await expect.element(selectText).toBeVisible()
    // The wrapper fades in too: wait until the only animations left are the button's
    await expect.poll(() => document.getAnimations().length).toBe(0)

    await userEvent.click(selectText)
    const button = page.getByTestId('inline-comment-button')
    await expect.element(button).toBeInTheDocument()

    // Hold the fade midway, so the click below lands while the button is still fading in
    const fade = document.getAnimations()
    for (const animation of fade) animation.pause()
    expect(fade.length).toBeGreaterThan(0)

    await userEvent.click(button)
    for (const animation of fade) animation.finish()

    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
