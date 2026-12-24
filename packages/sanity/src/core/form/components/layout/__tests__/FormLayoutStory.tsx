import {Card} from '@sanity/ui'
import {type ReactNode} from 'react'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {FormCell} from '../FormCell'
import {FormContainer} from '../FormContainer'
import {FormRow, SuppressFormRowGutter} from '../FormRow'

const FIELD_CARD = {padding: 3, radius: 2, border: true} as const

const CHANGE_BAR = (
  <div
    data-testid="form-gutter-start"
    style={{
      width: 4,
      height: 24,
      borderRadius: 2,
      background: 'var(--card-badge-caution-dot-color)',
    }}
  />
)

function Labelled({label, children}: {label: string; children: ReactNode}) {
  return (
    <VStack gap={2}>
      <Text muted size={1} weight="medium" as="div" trim={true}>
        {label}
      </Text>
      {children}
    </VStack>
  )
}

function Field({title}: {title: string}) {
  return (
    <Card {...FIELD_CARD}>
      <Text size={1} as="div" trim={true}>
        {title}
      </Text>
    </Card>
  )
}

/**
 * Chromatic sentinel for form gutter layout after the Panda CSS migration:
 * `FormContainer` / `FormRow` / `FormCell` read Sanity UI theme space tokens
 * into CSS variables, then `data-gutter` opens the 16px start/end tracks.
 * Nested rows collapse the end track; `SuppressFormRowGutter` keeps a row
 * flush. A caution bar in `gutterStartCell` is the change-indicator slot.
 * Fixture copy only.
 */
export function FormLayoutStory() {
  return (
    <TestWrapper schemaTypes={[]} betaFeatures={{variants: {enabled: true}}}>
      <Card padding={4} style={{maxWidth: 560}}>
        <FormContainer data-testid="form-layout-guttered">
          <VStack gap={5}>
            <Labelled label="gutter on">
              <FormRow>
                <Field title="Title field" />
              </FormRow>
            </Labelled>
            <Labelled label="nested row (end gutter collapsed)">
              <FormRow>
                <Field title="Object field" />
                <FormRow>
                  <Field title="Nested field" />
                </FormRow>
              </FormRow>
            </Labelled>
            <Labelled label="gutter start cell">
              <FormRow gutterStartCell={CHANGE_BAR}>
                <Field title="Changed field" />
              </FormRow>
            </Labelled>
            <Labelled label="gutter suppressed">
              <SuppressFormRowGutter>
                <FormRow>
                  <Field title="Flush field" />
                </FormRow>
              </SuppressFormRowGutter>
            </Labelled>
            <Labelled label="explicit cells">
              <FormRow>
                <FormCell $area="body">
                  <Field title="Body cell" />
                </FormCell>
              </FormRow>
            </Labelled>
          </VStack>
        </FormContainer>
      </Card>
    </TestWrapper>
  )
}
