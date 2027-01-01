import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CopyIcon} from '@sanity/icons/Copy'
import {DocumentsIcon} from '@sanity/icons/Documents'
import {Card} from '@sanity/ui'
import noop from 'lodash-es/noop.js'
import {type ReactNode} from 'react'
import {Box, Flex, Icon, Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Button} from '../../../../ui-components/button/Button'
import {
  ChevronWrapper,
  CrossDatasetReferencesDetails,
  CrossDatasetReferencesSummary,
  DocumentIdFlex,
  OtherReferenceCount,
  Table,
} from '../ConfirmDeleteDialog.styles'

const HIDDEN_REFERENCES = [{}, {}]
const THREE_HIDDEN = {totalCount: 5, references: HIDDEN_REFERENCES}

function Section(props: {title: string; children: ReactNode}) {
  return (
    <VStack gap={2}>
      <Text muted size={1} weight="medium" as="div" trim={true}>
        {props.title}
      </Text>
      {props.children}
    </VStack>
  )
}

function CdrSummary(props: {title: string; subtitle: string}) {
  return (
    <CrossDatasetReferencesSummary>
      <Card as="a" radius={2} shadow={1} paddingY={1}>
        <Flex alignItems="center" gap={3} paddingX={3} paddingY={1}>
          <Icon icon={DocumentsIcon} size={1} />
          <VStack gap={2}>
            <Text truncate={1} size={1} as="div" trim={true}>
              {props.title}
            </Text>
            <Text truncate={1} size={1} muted as="div" trim={true}>
              {props.subtitle}
            </Text>
          </VStack>
          <ChevronWrapper>
            <Icon icon={ChevronDownIcon} size={1} muted />
          </ChevronWrapper>
        </Flex>
      </Card>
    </CrossDatasetReferencesSummary>
  )
}

/**
 * Chromatic sentinel for the inventory confirm-delete dialog chrome after the
 * Panda CSS and ui5 Flex/Box/Text migration: OtherReferenceCount footer,
 * closed vs open cross-dataset details (chevron rotation), and the table
 * whose theme space vars pad cells next to DocumentIdFlex's 33px min height.
 * Copy is locale/fixture only; tooltips stay closed.
 */
export function ConfirmDeleteDialogStylesStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 480}} data-testid="confirm-delete-dialog-styles">
        <VStack gap={5}>
          <Section title="other references">
            <OtherReferenceCount {...THREE_HIDDEN} />
          </Section>
          <Section title="cross-dataset collapsed">
            <Card radius={2} shadow={1} padding={1}>
              <CrossDatasetReferencesDetails data-testid="cross-dataset-references">
                <CdrSummary title="2 documents in another dataset" subtitle="Dataset: production" />
              </CrossDatasetReferencesDetails>
            </Card>
          </Section>
          <Section title="cross-dataset expanded">
            <Card radius={2} shadow={1} padding={1}>
              <CrossDatasetReferencesDetails data-testid="cross-dataset-references" open>
                <CdrSummary
                  title="2 documents in 2 datasets"
                  subtitle="Datasets: production, staging"
                />
                <Box overflow="auto" paddingTop={2}>
                  <Table>
                    <thead>
                      <tr>
                        <th>
                          <Text
                            muted
                            size={1}
                            style={{minWidth: '5rem'}}
                            weight="medium"
                            as="div"
                            trim={true}
                          >
                            Project ID
                          </Text>
                        </th>
                        <th>
                          <Text muted size={1} weight="medium" as="div" trim={true}>
                            Dataset
                          </Text>
                        </th>
                        <th>
                          <Text muted size={1} weight="medium" as="div" trim={true}>
                            Document ID
                          </Text>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <Text size={1} as="div" trim={true}>
                            project-a
                          </Text>
                        </td>
                        <td>
                          <Text size={1} as="div" trim={true}>
                            production
                          </Text>
                        </td>
                        <td>
                          <DocumentIdFlex alignItems="center" gap={2} justifyContent="flex-end">
                            <Text truncate={1} size={1} as="div" trim={true}>
                              doc-hero
                            </Text>
                            <Button
                              mode="bleed"
                              icon={CopyIcon}
                              tooltipProps={{content: 'Copy ID to clipboard'}}
                              onClick={noop}
                            />
                          </DocumentIdFlex>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <Text size={1} as="div" trim={true}>
                            project-b
                          </Text>
                        </td>
                        <td>
                          <Text size={1} as="div" trim={true}>
                            staging
                          </Text>
                        </td>
                        <td>
                          <DocumentIdFlex alignItems="center" gap={2} justifyContent="flex-end">
                            <Text truncate={1} size={1} as="div" trim={true}>
                              doc-landing
                            </Text>
                          </DocumentIdFlex>
                        </td>
                      </tr>
                    </tbody>
                  </Table>
                  <OtherReferenceCount {...THREE_HIDDEN} />
                </Box>
              </CrossDatasetReferencesDetails>
            </Card>
          </Section>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
