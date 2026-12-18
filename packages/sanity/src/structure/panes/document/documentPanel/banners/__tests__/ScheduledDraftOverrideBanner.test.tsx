import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {ScheduledDraftOverrideBanner} from '../ScheduledDraftOverrideBanner'

describe('ScheduledDraftOverrideBanner', () => {
  it('warns that editing the draft overrides the scheduled draft', async () => {
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(<ScheduledDraftOverrideBanner />, {wrapper})

    expect(screen.getByText(/a scheduled draft for this document exists/i)).toBeInTheDocument()
  })
})
