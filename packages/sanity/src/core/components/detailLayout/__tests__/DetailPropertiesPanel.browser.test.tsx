import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {expectStable, testHelpers} from '../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {DetailPropertiesPanel, type DetailPropertiesSection} from '../DetailPropertiesPanel'

const LONG_LABEL = 'A field title that is far too long for the label column'

const LONG_LABEL_SECTIONS: DetailPropertiesSection[] = [
  {
    rows: [
      {label: LONG_LABEL, value: 'Reviewed'},
      {label: 'Status', value: 'Valid'},
    ],
  },
]

const SHORT_LABEL_SECTIONS: DetailPropertiesSection[] = [
  {title: 'Conditions', rows: [{label: 'Audience segment', value: 'All'}]},
]

function PanelHarness({
  sections,
  maxWidth,
}: {
  sections: DetailPropertiesSection[]
  maxWidth?: number
}) {
  return (
    <TestWrapper schemaTypes={[]}>
      <DetailPropertiesPanel testId="panel" sections={sections} maxWidth={maxWidth} />
    </TestWrapper>
  )
}

function isTruncated(text: string): boolean {
  const element = page.getByText(text, {exact: true}).element()
  return element.scrollWidth > element.clientWidth
}

async function settledPanelWidth(): Promise<number> {
  await expect.element(page.getByTestId('panel')).toBeVisible()
  await document.fonts.ready
  return expectStable(() => page.getByTestId('panel').element().getBoundingClientRect().width)
}

describe('DetailPropertiesPanel', () => {
  test('truncates a long label and keeps the values in view', async () => {
    void render(<PanelHarness sections={LONG_LABEL_SECTIONS} />)

    expect(await settledPanelWidth()).toBeLessThanOrEqual(300)
    expect(isTruncated(LONG_LABEL)).toBe(true)
    expect(isTruncated('Reviewed')).toBe(false)
    expect(isTruncated('Valid')).toBe(false)
    await expect.element(page.getByTitle(LONG_LABEL)).toBeVisible()

    await testHelpers().settleChromaticEndState()
  })

  test('shows a label that fits in full, in a panel sized to its content', async () => {
    void render(<PanelHarness sections={SHORT_LABEL_SECTIONS} maxWidth={480} />)

    expect(await settledPanelWidth()).toBeLessThan(240)
    expect(isTruncated('Audience segment')).toBe(false)
    expect(isTruncated('All')).toBe(false)

    await testHelpers().settleChromaticEndState()
  })
})
