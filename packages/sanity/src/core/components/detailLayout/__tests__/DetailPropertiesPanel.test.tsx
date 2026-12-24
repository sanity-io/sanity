import {render, screen, within} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {DetailPropertiesPanel} from '../DetailPropertiesPanel'

describe('DetailPropertiesPanel', () => {
  it('renders only its sections when no footer is passed', async () => {
    const wrapper = await createTestProvider()

    render(
      <DetailPropertiesPanel
        maxWidth={480}
        testId="properties"
        sections={[{title: 'Conditions', rows: [{label: 'Audience', value: 'Loyal customers'}]}]}
      />,
      {wrapper},
    )

    const panel = screen.getByTestId('properties')
    expect(panel.textContent).toBe('ConditionsAudienceLoyal customers')
    expect(within(panel).queryByRole('button')).toBeNull()
  })

  it('gives each label and value a tooltip with its full text', async () => {
    const wrapper = await createTestProvider()
    const label = 'A field title that is too long for the label column'

    render(<DetailPropertiesPanel sections={[{rows: [{label, value: 'Reviewed'}]}]} />, {wrapper})

    expect(screen.getByText(label).closest('[title]')).toHaveAttribute('title', label)
    expect(screen.getByText('Reviewed').closest('[title]')).toHaveAttribute('title', 'Reviewed')
  })

  it('renders a footer under the sections when one is passed', async () => {
    const wrapper = await createTestProvider()

    render(
      <DetailPropertiesPanel
        testId="release-detail-metadata"
        sections={[{rows: [{label: 'Status', value: 'Valid'}]}]}
        footer={<button type="button">Show fewer</button>}
      />,
      {wrapper},
    )

    const panel = screen.getByTestId('release-detail-metadata')
    expect(panel.textContent).toBe('StatusValidShow fewer')
  })
})
