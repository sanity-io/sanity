import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {VStack} from '../../../../../ui-kit'
import {FormFieldSetLegend} from '../FormFieldSetLegend'

const fieldsetStyle = {border: 0, margin: 0, padding: 0, position: 'relative'} as const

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
      </VStack>
    </TestWrapper>
  )
}
