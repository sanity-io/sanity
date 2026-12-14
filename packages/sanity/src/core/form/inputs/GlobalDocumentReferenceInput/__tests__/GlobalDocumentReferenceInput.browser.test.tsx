import {VStack} from '@astryxdesign/core/VStack'
import {BookIcon} from '@sanity/icons/Book'
import {
  defineField,
  defineType,
  type GlobalDocumentReferenceSchemaType,
  type ObjectSchemaType,
} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import noop from 'lodash-es/noop.js'
import {type ComponentProps, useCallback, useState} from 'react'
import {of} from 'rxjs'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {testHelpers} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {useSchema} from '../../../../hooks/useSchema'
import {GlobalDocumentReferenceInput} from '../GlobalDocumentReferenceInput'
import {OptionPreview} from '../OptionPreview'
import {PreviewReferenceValue} from '../PreviewReferenceValue'
import {ReferenceAutocomplete} from '../ReferenceAutocomplete'
import {type GlobalDocumentReferenceInfo} from '../types'

const styles = stylex.create({
  page: {
    maxWidth: 480,
  },
})

const BOOK_TARGET = {
  type: 'book',
  title: 'Book',
  icon: BookIcon,
  preview: {select: {title: 'title'}},
}

const BOOK_REFERENCE_INFO = {
  id: 'book-1',
  type: 'book',
  availability: {available: true, reason: 'READABLE'} as const,
  preview: {
    published: {title: 'The Left Hand of Darkness', subtitle: 'Ursula K. Le Guin'},
  },
}

const SEARCH_RESULT_REFERENCE_INFO = {
  ...BOOK_REFERENCE_INFO,
  preview: {published: {title: 'Search result fixture'}},
}

function getGlobalDocumentReferenceInfo() {
  return of(SEARCH_RESULT_REFERENCE_INFO satisfies GlobalDocumentReferenceInfo)
}

function emptySearch() {
  return of([])
}

const SCHEMA = [
  defineType({
    type: 'document',
    name: 'test',
    title: 'Test',
    fields: [
      defineField({
        type: 'globalDocumentReference',
        name: 'globalBook',
        title: 'Global book',
        resourceType: 'dataset',
        resourceId: 'abc123.library',
        to: [BOOK_TARGET],
      }),
    ],
  }),
]

const LOADED_REFERENCE_INFO = {
  isLoading: false as const,
  result: BOOK_REFERENCE_INFO,
  error: undefined,
  retry: noop,
}

function GlobalDocumentReferenceFields() {
  const schema = useSchema()
  const documentType = schema.get('test') as ObjectSchemaType
  const referenceType = documentType.fields[0].type as GlobalDocumentReferenceSchemaType

  return (
    <StudioCard padding={4} xstyle={styles.page}>
      <VStack gap={5}>
        <OptionPreview
          document={{_id: 'book-1', _type: 'book'}}
          getReferenceInfo={getGlobalDocumentReferenceInfo}
          referenceType={referenceType}
        />
        <PreviewReferenceValue
          referenceInfo={LOADED_REFERENCE_INFO}
          type={referenceType}
          value={{
            _type: 'globalDocumentReference',
            _ref: 'dataset:abc123.library:book-1',
          }}
        />
        <GlobalDocumentReferenceInput
          {...({
            changed: false,
            elementProps: {id: 'global-document-reference', onBlur: noop, onFocus: noop, ref: null},
            focusPath: [],
            focused: false,
            getReferenceInfo: getGlobalDocumentReferenceInfo,
            id: 'global-document-reference',
            level: 0,
            onChange: noop,
            onPathBlur: noop,
            onPathFocus: noop,
            onSearch: emptySearch,
            path: [],
            presence: [],
            readOnly: false,
            schemaType: referenceType,
            validation: [],
            value: undefined,
          } as unknown as ComponentProps<typeof GlobalDocumentReferenceInput>)}
        />
      </VStack>
    </StudioCard>
  )
}

function GlobalDocumentReferenceInputHarness() {
  return (
    <TestWrapper schemaTypes={SCHEMA}>
      <GlobalDocumentReferenceFields />
    </TestWrapper>
  )
}

const NO_OPTIONS: never[] = []

function ReferenceAutocompleteNoResults() {
  const [referenceElement, setReferenceElement] = useState<HTMLDivElement | null>(null)
  const [searchString, setSearchString] = useState('')
  const handleQueryChange = useCallback((query: string | null) => setSearchString(query ?? ''), [])

  return (
    <StudioCard padding={4} xstyle={styles.page}>
      <div ref={setReferenceElement}>
        <ReferenceAutocomplete
          data-testid="autocomplete"
          id="global-document-reference-autocomplete"
          onQueryChange={handleQueryChange}
          options={NO_OPTIONS}
          placeholder="Type to search"
          radius={2}
          referenceElement={referenceElement}
          searchString={searchString}
        />
      </div>
    </StudioCard>
  )
}

function ReferenceAutocompleteHarness() {
  return (
    <TestWrapper schemaTypes={SCHEMA}>
      <ReferenceAutocompleteNoResults />
    </TestWrapper>
  )
}

describe('global document reference input', () => {
  test('renders option preview, loaded preview, and an empty input', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<GlobalDocumentReferenceInputHarness />)

    await expect.element(page.getByText('Search result fixture')).toBeVisible()
    await expect.element(page.getByText('The Left Hand of Darkness')).toBeVisible()
    await expect.element(page.getByTestId('autocomplete')).toBeVisible()
    await settleChromaticEndState()
  })

  test('renders the autocomplete "no results" popover for a search without hits', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<ReferenceAutocompleteHarness />)

    await page.getByTestId('autocomplete').click()
    await userEvent.keyboard('Ursula')

    const $popover = page.getByTestId('autocomplete-popover')
    await expect.element($popover).toBeVisible()
    await expect.element($popover).toMatchTextContent('No results for “Ursula”')
    // Parking the pointer leaves the input focused, so the popover stays open.
    await settleChromaticEndState()
    await expect.element($popover).toBeVisible()
  })
})
