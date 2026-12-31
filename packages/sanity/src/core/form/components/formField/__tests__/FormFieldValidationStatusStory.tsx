import {type FormNodeValidation} from '@sanity/types'
import {Flex} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {FormFieldValidationStatus} from '../FormFieldValidationStatus'

export const LONG_URL_MESSAGE =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit: http://www.reallylong.link/reallylonglink/33520/'

const LONG_URL_VALIDATION: FormNodeValidation[] = [
  {level: 'warning', message: LONG_URL_MESSAGE, path: []},
]

/**
 * Chromatic sentinel for the field validation tooltip: a long unbroken URL
 * must wrap inside the tooltip's fixed width instead of overflowing it.
 */
export function FormFieldValidationStatusStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Flex alignItems="center" justifyContent="center" style={{minHeight: 240}}>
        <FormFieldValidationStatus validation={LONG_URL_VALIDATION} placement="bottom" />
      </Flex>
    </TestWrapper>
  )
}
