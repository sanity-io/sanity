import {ResourceProvider} from '@sanity/sdk-react'
import {defineField} from '@sanity/types'
import {describe, expect, test, vi} from 'vitest'

import {renderStringInput} from '../../../../../../test/form/renderStringInput'
import {FormValueProvider} from '../../../contexts/FormValue'
import {type StringInputProps} from '../../../types/inputProps'
import {DateTimeInput} from '../DateTimeInput'

vi.unmock('../../../../store/preferences/useStudioPreference')

// Like the Media Library's form, which is scoped to an organization and has no project, so the
// time zone preference, stored per project, has nowhere to be stored
function DateTimeInputWithoutProject(inputProps: StringInputProps) {
  return (
    <ResourceProvider resource={{mediaLibraryId: 'test'}} fallback={null}>
      <FormValueProvider value={{_id: 'test123', _type: 'datetime'}}>
        <DateTimeInput {...inputProps} />
      </FormValueProvider>
    </ResourceProvider>
  )
}

describe('DateTimeInput under an App SDK instance without a project', () => {
  test('renders in the local time zone', async () => {
    const {result} = await renderStringInput({
      fieldDefinition: defineField({
        type: 'datetime',
        name: 'test',
        options: {allowTimeZoneSwitch: true},
      }),
      props: {documentValue: {test: '2021-03-28T17:23:00.000Z'}},
      render: (inputProps) => <DateTimeInputWithoutProject {...inputProps} />,
    })

    // The test environment runs in America/Los_Angeles
    expect(result.container.querySelector('input')!.value).toBe('2021-03-28 10:23')
  })

  test("renders in the field's default time zone", async () => {
    const {result} = await renderStringInput({
      fieldDefinition: defineField({
        type: 'datetime',
        name: 'test',
        options: {displayTimeZone: 'Europe/Oslo'},
      }),
      props: {documentValue: {test: '2021-03-28T17:23:00.000Z'}},
      render: (inputProps) => <DateTimeInputWithoutProject {...inputProps} />,
    })

    expect(result.container.querySelector('input')!.value).toBe('2021-03-28 19:23')
  })
})
