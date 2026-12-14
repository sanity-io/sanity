import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type BooleanSchemaType} from '@sanity/types'
import {DocumentChangeContext} from 'sanity/_singletons'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../../astryx'
import {type DocumentChangeContextInstance} from '../../../../diff/contexts/DocumentChangeContext'
import {type BooleanDiff} from '../../../../types'
import {BooleanFieldDiff} from '../BooleanFieldDiff'

const SWITCH_SCHEMA = {
  name: 'featured',
  title: 'Featured',
  jsonType: 'boolean',
} as BooleanSchemaType

const CHECKBOX_SCHEMA = {
  name: 'approved',
  title: 'Approved',
  jsonType: 'boolean',
  options: {layout: 'checkbox'},
} as BooleanSchemaType

const CHANGED: BooleanDiff = {
  type: 'boolean',
  action: 'changed',
  isChanged: true,
  fromValue: false,
  toValue: true,
  annotation: null,
}

const ADDED: BooleanDiff = {
  type: 'boolean',
  action: 'added',
  isChanged: true,
  fromValue: undefined,
  toValue: true,
  annotation: null,
}

const DOCUMENT_CHANGE: DocumentChangeContextInstance = {
  documentId: 'doc-boolean-diff',
  schemaType: SWITCH_SCHEMA,
  rootDiff: null,
  isComparingCurrent: true,
  FieldWrapper: (props) => props.children,
  value: {},
  showFromValue: true,
}

/**
 * Chromatic sentinel for review-changes boolean diffs: Box spacing around
 * the from/to arrow and field title, plus switch vs checkbox layouts.
 * Tooltips stay closed (no annotations). Grid harness for the co-located
 * Storybook CSF file.
 */
export function BooleanFieldDiffStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <DocumentChangeContext.Provider value={DOCUMENT_CHANGE}>
        <StudioCard padding={4} style={{maxWidth: 420}}>
          <VStack gap={8}>
            <VStack gap={2}>
              <Text as="div" color="secondary" hasCapsize type="label">
                switch changed
              </Text>
              <BooleanFieldDiff diff={CHANGED} schemaType={SWITCH_SCHEMA} />
            </VStack>
            <VStack gap={2}>
              <Text as="div" color="secondary" hasCapsize type="label">
                checkbox changed
              </Text>
              <BooleanFieldDiff diff={CHANGED} schemaType={CHECKBOX_SCHEMA} />
            </VStack>
            <VStack gap={2}>
              <Text as="div" color="secondary" hasCapsize type="label">
                switch added
              </Text>
              <BooleanFieldDiff diff={ADDED} schemaType={SWITCH_SCHEMA} />
            </VStack>
          </VStack>
        </StudioCard>
      </DocumentChangeContext.Provider>
    </TestWrapper>
  )
}
