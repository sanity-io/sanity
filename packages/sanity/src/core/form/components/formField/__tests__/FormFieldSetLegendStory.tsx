import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {FormFieldSetLegend} from '../FormFieldSetLegend'

const styles = stylex.create({
  fieldset: {borderWidth: 0, margin: 0, padding: 0, position: 'relative'},
})

/** Shows collapsed and expanded disclosure triangles at their intended size. */
export function FormFieldSetLegendStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <VStack gap={5}>
        <fieldset {...stylex.props(styles.fieldset)}>
          <FormFieldSetLegend collapsed={true} collapsible title="Collapsed fieldset" />
        </fieldset>
        <fieldset {...stylex.props(styles.fieldset)}>
          <FormFieldSetLegend collapsed={false} collapsible title="Expanded fieldset" />
        </fieldset>
      </VStack>
    </TestWrapper>
  )
}
