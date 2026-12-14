import {type ComponentProps} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {KitProvider} from '../../../../../ui-kit'
import {TextWithTone} from '../../../../components/textWithTone/TextWithTone'
import {ReferenceLinkCard} from '../ReferenceLinkCard'

function LinkComponent(
  props: ComponentProps<'a'> & {
    documentId?: string
    documentType?: string
    parentRefPath?: unknown
  },
) {
  const {documentId: _id, documentType: _type, parentRefPath: _path, ...rest} = props
  return <a {...rest} />
}

describe.each(['light', 'dark'] as const)('ReferenceLinkCard in the %s scheme', (scheme) => {
  it('keeps the colour of the card for toned text in it while it is selected or pressed', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <ReferenceLinkCard
          as={LinkComponent}
          data-testid="idle"
          documentId="doc"
          documentType="book"
          href="#"
          parentRefPath={[]}
        >
          <TextWithTone data-testid="idle-text" tone="critical">
            Idle
          </TextWithTone>
        </ReferenceLinkCard>
        <ReferenceLinkCard
          as={LinkComponent}
          data-testid="selected"
          documentId="doc"
          documentType="book"
          href="#"
          parentRefPath={[]}
          selected
          tone="primary"
        >
          <TextWithTone data-testid="selected-text" tone="critical">
            Selected
          </TextWithTone>
        </ReferenceLinkCard>
      </KitProvider>,
    )

    const color = (testId: string) =>
      getComputedStyle(document.querySelector(`[data-testid="${testId}"]`)!).color
    expect(color('idle-text')).not.toBe(color('idle'))
    expect(color('selected-text')).toBe(color('selected'))
  })
})
