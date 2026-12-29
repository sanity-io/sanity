import {type FormNodeValidation} from '@sanity/types'
import {Card} from '@sanity/ui'
import noop from 'lodash-es/noop.js'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {FormFieldHeaderText} from '../FormFieldHeaderText'
import {FormFieldSet} from '../FormFieldSet'

const ERROR_VALIDATION: FormNodeValidation[] = [
  {level: 'error', message: 'This field is required', path: []},
]

const SUFFIX = (
  <Text muted size={1} as="div" trim={true}>
    optional
  </Text>
)

/**
 * Chromatic sentinel for form-field header chrome after the Panda CSS
 * migration: ui5 label/description stack, the height-0 suffix row (deprecated
 * badge and validation glyph), untitled muted copy, and FormFieldSet's
 * collapsible fieldset (legend, nested content, level-1 left border) wrapping
 * FormFieldBaseHeader. Fixture titles only; validation tooltip stays closed.
 */
export function FormFieldChromeStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 480}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              titled
            </Text>
            <FormFieldHeaderText inputId="title-field" title="Article title" />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              untitled
            </Text>
            <FormFieldHeaderText inputId="untitled-field" />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              description and suffix
            </Text>
            <FormFieldHeaderText
              description="Used in the site header."
              inputId="described-field"
              suffix={SUFFIX}
              title="Display name"
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              deprecated and invalid
            </Text>
            <FormFieldHeaderText
              deprecated={{reason: 'Use the replacement field instead.'}}
              inputId="deprecated-field"
              title="Canonical title"
              validation={ERROR_VALIDATION}
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              fieldset expanded
            </Text>
            <FormFieldSet
              collapsed={false}
              collapsible
              description="Search engine metadata."
              inputId="seo-fieldset"
              onCollapse={noop}
              onExpand={noop}
              path={['seo']}
              title="SEO metadata"
            >
              <Text size={1} as="div" trim={true}>
                Nested field content
              </Text>
            </FormFieldSet>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              fieldset collapsed
            </Text>
            <FormFieldSet
              collapsed
              collapsible
              inputId="collapsed-fieldset"
              onCollapse={noop}
              onExpand={noop}
              path={['collapsed']}
              title="Collapsed fieldset"
            >
              <Text size={1} as="div" trim={true}>
                Hidden while collapsed
              </Text>
            </FormFieldSet>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              nested fieldset (level 1)
            </Text>
            <FormFieldSet
              collapsed={false}
              inputId="details-fieldset"
              level={1}
              path={['details']}
              title="Details"
            >
              <Text size={1} as="div" trim={true}>
                Nested field content
              </Text>
            </FormFieldSet>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
