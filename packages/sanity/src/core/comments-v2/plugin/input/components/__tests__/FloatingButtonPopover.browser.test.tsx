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

    // Hold each animation midway as it starts, so the click below lands while the button is still
    // fading in. The fade is shorter than a click takes to come back from the browser, so looking
    // for it afterwards can find it already finished.
    const fade: Animation[] = []
    const animate = Element.prototype.animate
    Element.prototype.animate = function holdMidway(this: Element, ...args) {
      const animation = animate.apply(this, args)
      const {duration} = animation.effect!.getComputedTiming()
      animation.pause()
      animation.currentTime = typeof duration === 'number' ? duration / 2 : 0
      fade.push(animation)
      return animation
    }
    try {
      await userEvent.click(selectText)
      const button = page.getByTestId('inline-comment-button')
      await expect.element(button).toBeInTheDocument()
      expect(fade.length).toBeGreaterThan(0)
      expect(fade.map((animation) => animation.playState)).not.toContain('finished')

      await userEvent.click(button)
      expect(fade.map((animation) => animation.playState)).not.toContain('finished')
    } finally {
      Element.prototype.animate = animate
      for (const animation of fade) animation.finish()
    }

    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
