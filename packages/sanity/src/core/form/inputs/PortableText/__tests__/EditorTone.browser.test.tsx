import {defineArrayMember, defineField, defineType} from '@sanity/types'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {Card} from '../../../../../ui-kit'
import {BlockObjectFallback} from '../BlockFallback'

const SCHEMA_TYPES = [
  defineType({
    type: 'document',
    name: 'test',
    title: 'Test',
    fields: [defineField({type: 'array', name: 'body', of: [defineArrayMember({type: 'block'})]})],
  }),
]

function backgroundOf(element: Element): string {
  return getComputedStyle(element).backgroundColor
}

/**
 * `@sanity/ui` v4 and `ui5` cards have the tone `default` unless they are told otherwise: a card
 * in a toned card is not tinted by it.
 */
describe('The placeholder of a Portable Text block object in a toned card', () => {
  it('has the default surface, not the tone of the card around it', async () => {
    await render(
      <TestWrapper schemaTypes={SCHEMA_TYPES}>
        <Card data-testid="caution" tone="caution">
          <BlockObjectFallback hasBlockActions={false} isFullscreen={false} nested={false} />
        </Card>
        <Card data-testid="default">default</Card>
      </TestWrapper>,
    )

    const fallback = document.querySelector(
      '[data-testid="block-object-fallback"] [data-ui="Card"]',
    )!
    expect(backgroundOf(fallback)).toBe(
      backgroundOf(document.querySelector('[data-testid="default"]')!),
    )
  })
})
