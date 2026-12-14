import '@astryxdesign/core/astryx.css'

import {TabList} from '@astryxdesign/core/TabList'
import {Theme} from '@astryxdesign/core/theme'
import {sanityTheme} from '@repo/eval-sanity-theme/astryx/sanity.theme.ts'
import {CogIcon} from '@sanity/icons/Cog'
import {useState} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Tab} from '../Tab'

function Strip() {
  const [value, setValue] = useState('tab-content')

  return (
    <Theme mode="light" theme={sanityTheme}>
      <TabList onChange={setValue} role="tablist" value={value}>
        <Tab aria-controls="panel" data-testid="tab-content" id="tab-content" label="Content" />
        <Tab
          aria-controls="panel"
          data-testid="tab-settings"
          iconRight={<CogIcon data-testid="settings-icon" />}
          id="tab-settings"
          label="Settings"
        />
      </TabList>
      <div id="panel" />
    </Theme>
  )
}

function textOf(testId: string): string | null {
  return document.querySelector(`[data-testid="${testId}"]`)!.textContent
}

function widthOf(testId: string): number {
  return document.querySelector(`[data-testid="${testId}"]`)!.getBoundingClientRect().width
}

describe('Tab', () => {
  test('has its label once in its text content', async () => {
    await render(<Strip />)

    await expect.element(page.getByRole('tab', {name: 'Settings'})).toBeVisible()
    expect(textOf('tab-content')).toBe('Content')
    expect(textOf('tab-settings')).toBe('Settings')
    await expect.element(page.getByTestId('settings-icon')).toBeVisible()
  })

  test('keeps its width when it is selected', async () => {
    await render(<Strip />)

    const before = widthOf('tab-settings')
    await userEvent.click(page.getByRole('tab', {name: 'Settings'}))
    await expect
      .element(page.getByRole('tab', {name: 'Settings'}))
      .toHaveAttribute('aria-selected', 'true')

    expect(widthOf('tab-settings')).toBe(before)
    expect(
      getComputedStyle(document.querySelector('[data-testid="tab-settings"]')!).fontWeight,
    ).not.toBe(getComputedStyle(document.querySelector('[data-testid="tab-content"]')!).fontWeight)
  })
})
