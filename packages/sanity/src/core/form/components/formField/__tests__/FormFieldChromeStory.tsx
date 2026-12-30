import {CopyIcon} from '@sanity/icons/Copy'
import {type FormNodeValidation} from '@sanity/types'
import {Card} from '@sanity/ui'
import noop from 'lodash-es/noop.js'
import {Flex, Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {type DocumentFieldActionNode} from '../../../../config/document/fieldActions/types'
import {FormFieldGutter} from '../../FormFieldGutter'
import {FormFieldBaseHeader} from '../FormFieldBaseHeader'
import {FormFieldHeaderText} from '../FormFieldHeaderText'
import {FormFieldSet} from '../FormFieldSet'

const ERROR_VALIDATION: FormNodeValidation[] = [
  {level: 'error', message: 'This field is required', path: []},
]

const FIELD_ACTIONS: DocumentFieldActionNode[] = [
  {
    type: 'action',
    icon: CopyIcon,
    onAction: noop,
    title: 'Copy field',
  },
]

const SUFFIX = (
  <Text muted size={1} as="div" trim={true}>
    optional
  </Text>
)

/**
 * Chromatic sentinel for form-field header chrome after the Panda CSS
 * migration: ui5 label/description stack, the height-0 suffix row (deprecated
 * badge and validation glyph), untitled muted copy, FormFieldSet's
 * collapsible fieldset, the hovered field-actions floating card, and the
 * base-variant gutter mark. Fixture titles only; validation and field-action
 * tooltips stay closed.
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
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              hovered field actions
            </Text>
            <FormFieldBaseHeader
              actions={FIELD_ACTIONS}
              content={<FormFieldHeaderText inputId="hovered-field" title="Hovered field" />}
              fieldFocused={false}
              fieldHovered
              inputId="hovered-field"
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              differs from base variant
            </Text>
            <Flex alignItems="center" gap={2}>
              {/* @ts-expect-error -- `path` only became required in v5.17; omitting it skips CSS-anchor absolute positioning so Chromatic snapshots the mark in flow. */}
              <FormFieldGutter changedFromBaseVariant />
              <FormFieldHeaderText inputId="gutter-field" title="Differs from base" />
            </Flex>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
