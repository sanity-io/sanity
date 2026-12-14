import {ThemeProvider} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {ToastProvider as LegacyToastProvider, useToast as useLegacyToast} from '@sanity/ui/toast'
import {useEffect} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {ToastProvider, useToast} from '..'
import {KitProvider} from '../../theme'

const studioTheme = buildTheme()

/**
 * The studio mounts both toast providers while the v4 call sites are ported. Each viewport sits in
 * the bottom right corner of the window, and the kit's must stack above the toasts of the v4 one.
 */
function Pushes(props: {kit?: boolean; legacy?: boolean}) {
  const legacy = useLegacyToast()
  const kit = useToast()
  useEffect(() => {
    if (props.legacy) legacy.push({id: 'legacy', title: 'Legacy toast', duration: 60_000})
    if (props.kit) kit.push({id: 'kit', title: 'Kit toast', duration: 60_000})
  }, [kit, legacy, props.kit, props.legacy])
  return null
}

function rectOf(selector: string): DOMRect {
  const element = document.querySelector(selector)
  if (!element) throw new Error(`No element ${selector}`)
  return element.getBoundingClientRect()
}

async function waitForRect(selector: string): Promise<DOMRect> {
  for (let attempt = 0; attempt < 100; attempt++) {
    const element = document.querySelector(selector)
    if (element && element.getBoundingClientRect().height > 0) {
      // A toast slides in: wait until it has stopped
      await new Promise((resolve) => setTimeout(resolve, 600))
      return rectOf(selector)
    }
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
  throw new Error(`${selector} did not render`)
}

describe('the kit toast viewport next to the one of @sanity/ui v4', () => {
  it('stacks the kit toasts above the v4 ones instead of over them', async () => {
    await render(
      <ThemeProvider theme={studioTheme}>
        <LegacyToastProvider paddingY={7} zOffset={1}>
          <KitProvider scheme="light">
            <ToastProvider paddingY={7} zOffset={1}>
              <Pushes kit legacy />
            </ToastProvider>
          </KitProvider>
        </LegacyToastProvider>
      </ThemeProvider>,
    )

    const kit = await waitForRect('div[data-ui="ToastProvider"] [data-ui="Toast"]')
    const legacyToast = await waitForRect('ul[data-ui="ToastProvider"] [data-ui="Toast"]')
    expect(kit.bottom).toBeLessThanOrEqual(legacyToast.top)
  })

  it('does not move the kit toasts while there are no v4 toasts', async () => {
    await render(
      <ThemeProvider theme={studioTheme}>
        <LegacyToastProvider paddingY={7} zOffset={1}>
          <KitProvider scheme="light">
            <ToastProvider paddingY={7} zOffset={1}>
              <Pushes kit />
            </ToastProvider>
          </KitProvider>
        </LegacyToastProvider>
      </ThemeProvider>,
    )

    const kit = await waitForRect('div[data-ui="ToastProvider"] [data-ui="Toast"]')
    const viewport = rectOf('div[data-ui="ToastProvider"]')
    expect(viewport.bottom).toBe(window.innerHeight)
    expect(kit.bottom).toBeLessThan(window.innerHeight)
  })
})
