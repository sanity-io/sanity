import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {Box, Flex} from '../../layout'
import {KitProvider} from '../../theme'
import {Button} from '../button/Button'

const LONG = 'A document type title that is a lot longer than the list it is in'

function frames(testId: string) {
  const button = document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)!
  const text = [...button.querySelectorAll<HTMLElement>('span')].find(
    (span) => getComputedStyle(span).textOverflow === 'ellipsis',
  )
  return {button, text}
}

describe.each(['light', 'dark'] as const)('a Button of width="fill" in the %s scheme', (scheme) => {
  it('truncates its label with an ellipsis in a list that is narrower than it', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <div data-testid="popup" style={{display: 'flex', flexDirection: 'column', maxWidth: 160}}>
          <Flex flexDirection="column">
            <Box>
              <Button
                data-testid="plain"
                justify="flex-start"
                mode="bleed"
                text={LONG}
                width="fill"
              />
            </Box>
            <Box>
              <Button
                data-testid="with-icon"
                iconRight={() => <svg data-testid="check" height="1em" width="1em" />}
                justify="flex-start"
                mode="bleed"
                text={LONG}
                width="fill"
              />
            </Box>
          </Flex>
        </div>
      </KitProvider>,
    )

    const popup = document.querySelector<HTMLElement>('[data-testid="popup"]')!
    for (const id of ['plain', 'with-icon']) {
      const {button, text} = frames(id)
      expect(button.getBoundingClientRect().width, id).toBeLessThanOrEqual(popup.clientWidth)
      expect(button.scrollWidth, id).toBeLessThanOrEqual(button.clientWidth + 1)
      expect(text, id).toBeDefined()
      expect(getComputedStyle(text!).overflow, id).toBe('hidden')
      // The label is cut to the button, and what is cut is the label's own overflow
      expect(text!.scrollWidth, id).toBeGreaterThan(text!.clientWidth)
    }
    // The check stays whole at the end of the row
    const check = document.querySelector('[data-testid="check"]')!.getBoundingClientRect()
    expect(check.right).toBeLessThanOrEqual(popup.getBoundingClientRect().right)
  })
})
