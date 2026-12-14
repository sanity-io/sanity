import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {defineField, defineType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import noop from 'lodash-es/noop.js'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {testHelpers} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {InvalidValueInput} from '../InvalidValueInput'
import {UntypedValueInput} from '../UntypedValueInput'

const styles = stylex.create({
  card: {maxWidth: '560px'},
})

const SCHEMA = [
  defineType({
    type: 'document',
    name: 'article',
    title: 'Article',
    fields: [defineField({type: 'string', name: 'title', title: 'Title'})],
  }),
]

function InvalidValueInputHarness() {
  return (
    <TestWrapper schemaTypes={SCHEMA}>
      <StudioCard padding={4} xstyle={styles.card}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text type="label" color="secondary" display="block" hasCapsize>
              invalid primitive value
            </Text>
            <InvalidValueInput
              actualType="number"
              onChange={noop}
              validTypes={['string']}
              value={42}
            />
          </VStack>
          <VStack gap={2}>
            <Text type="label" color="secondary" display="block" hasCapsize>
              object without a type
            </Text>
            <UntypedValueInput
              onChange={noop}
              validTypes={['article']}
              value={{title: 'Untyped article'}}
            />
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}

describe('InvalidValueInput', () => {
  test('renders invalid and untyped values', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<InvalidValueInputHarness />)

    await expect.element(page.getByText('Invalid property value')).toBeVisible()
    await expect.element(page.getByText('Convert to article')).toBeVisible()
    await settleChromaticEndState()
  })
})
