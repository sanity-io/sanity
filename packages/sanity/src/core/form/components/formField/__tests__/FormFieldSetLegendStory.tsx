import {Flex, Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {FormFieldSetLegend} from '../FormFieldSetLegend'
import {FormFieldStatus} from '../FormFieldStatus'

const fieldsetStyle = {border: 0, margin: 0, padding: 0, position: 'relative'} as const

const AVATAR = (
  <div
    style={{
      width: 21,
      height: 21,
      borderRadius: '50%',
      background: 'var(--card-badge-primary-dot-color)',
    }}
  />
)

/** Shows collapsed and expanded disclosure triangles at their intended size. */
export function FormFieldSetLegendStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <VStack gap={4}>
        <fieldset style={fieldsetStyle}>
          <FormFieldSetLegend collapsed={true} collapsible title="Collapsed fieldset" />
        </fieldset>
        <fieldset style={fieldsetStyle}>
          <FormFieldSetLegend collapsed={false} collapsible title="Expanded fieldset" />
        </fieldset>
        <Flex alignItems="stretch" gap={3} style={{minHeight: 64}}>
          <Text size={1} as="div" trim={true}>
            status bottom
          </Text>
          <FormFieldStatus maxAvatars={4} position="bottom">
            {AVATAR}
          </FormFieldStatus>
        </Flex>
        <Flex alignItems="stretch" gap={3} style={{minHeight: 64}}>
          <Text size={1} as="div" trim={true}>
            status top, one avatar
          </Text>
          <FormFieldStatus maxAvatars={1} position="top">
            {AVATAR}
          </FormFieldStatus>
        </Flex>
      </VStack>
    </TestWrapper>
  )
}
