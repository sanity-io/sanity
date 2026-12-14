import {defineField} from '@sanity/types'
import {useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {
  asReleaseMetadata,
  toReleaseMetadataRecord,
  type ReleaseMetadataRecord,
} from '../../../metadata/mergeReleaseMetadata'
import {ReleaseMetadataForm} from '../ReleaseMetadataForm'

const legalReviewField = defineField({
  name: 'legalReview',
  title: 'Legal review',
  type: 'string',
  options: {
    list: [
      {title: 'Not reviewed', value: 'notReviewed'},
      {title: 'Reviewed', value: 'reviewed'},
    ],
  },
})

const signOffField = defineField({
  name: 'signOff',
  title: 'Sign-off',
  type: 'object',
  fields: [defineField({name: 'reviewer', title: 'Reviewer', type: 'string'})],
})

function MetadataFormHarness() {
  const [metadata, setMetadata] = useState<ReleaseMetadataRecord>({releaseType: 'asap'})
  return (
    <TestWrapper
      betaFeatures={{variants: {enabled: true}}}
      schemaTypes={[]}
      workspaceOptions={{releases: {metadata: {fields: [legalReviewField, signOffField]}}}}
    >
      <ReleaseMetadataForm
        metadata={asReleaseMetadata(metadata)}
        onChange={(next) => setMetadata(toReleaseMetadataRecord(next))}
      />
    </TestWrapper>
  )
}

/** The computed length of a CSS expression, measured as a margin on a probe in `host`. */
function measureLength(host: Element, expression: string): string {
  const probe = document.createElement('div')
  probe.style.marginLeft = expression
  host.append(probe)
  const length = getComputedStyle(probe).marginLeft
  probe.remove()
  return length
}

describe('ReleaseMetadataForm layout', () => {
  it('lays the metadata rows out on the dialog gap, without the form gutter', async () => {
    void render(<MetadataFormHarness />)

    await expect.element(page.getByTestId('field-legalReview')).toBeVisible()
    await expect.element(page.getByTestId('field-signOff.reviewer')).toBeVisible()

    const align = page.getByTestId('release-metadata-form-align').element()
    const stack = align.querySelector(':scope > [data-ui="VStack"]')!
    const style = getComputedStyle(align)

    // A header already pads its label by space 2, which counts as part of the dialog gap
    expect(style.marginBlockStart).toBe(measureLength(align, 'calc(var(--sui-space-2) * -1)'))
    expect(style.marginInlineStart).toBe('0px')
    expect(getComputedStyle(stack).rowGap).toBe(
      measureLength(align, 'calc(var(--sui-space-5) - var(--sui-space-2))'),
    )
  })
})
