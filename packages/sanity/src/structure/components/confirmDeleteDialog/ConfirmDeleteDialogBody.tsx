import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CopyIcon} from '@sanity/icons/Copy'
import {DocumentsIcon} from '@sanity/icons/Documents'
import {UnknownIcon} from '@sanity/icons/Unknown'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'
import {Translate, useTranslation} from 'sanity/i18n'

import {StudioCard, useStudioToast} from '../../../core/astryx'
import {useSchema} from '../../../core/hooks/useSchema'
import {SanityDefaultPreview} from '../../../core/preview/components/SanityDefaultPreview'
import {Button} from '../../../ui-components/button/Button'
import {structureLocaleNamespace} from '../../i18n'
import {OtherReferenceCount} from './OtherReferenceCount'
import {ReferencePreviewLink} from './ReferencePreviewLink'
import {type ReferringDocuments} from './useReferringDocuments'
import {VersionsPreviewList} from './VersionsPreviewList'

const styles = stylex.create({
  icon: {
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
    margin: '-0.375rem',
  },
  mutedIcon: {
    color: 'var(--card-muted-fg-color)',
  },
  cautionIcon: {
    color: 'var(--card-icon-color)',
  },
  noShrink: {
    flex: 'none',
  },
  autoFlex: {
    flex: '1 1 auto',
  },
  cautionMessage: {
    flexBasis: '0%',
    flexGrow: 1,
    marginLeft: primitives['--sanity-space-3'],
  },
  chevronWrapper: {
    marginLeft: 'auto',
    transform: {
      default: null,
      [stylex.when.ancestor(':is([open])')]: 'rotate(180deg)',
    },
  },
  details: {
    flex: 'none',
  },
  detailsBordered: {
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--card-shadow-outline-color)',
  },
  summary: {
    'listStyle': 'none',
    '::-webkit-details-marker': {
      display: 'none',
    },
  },
  summaryCard: {
    marginTop: primitives['--sanity-space-0'],
    paddingBlock: primitives['--sanity-space-1'],
  },
  summaryCardSpaced: {
    marginTop: primitives['--sanity-space-2'],
  },
  summaryRow: {
    paddingInline: primitives['--sanity-space-3'],
    paddingBlock: primitives['--sanity-space-1'],
  },
  tableWrapper: {
    overflow: 'auto',
    paddingTop: primitives['--sanity-space-2'],
  },
  table: {
    width: '100%',
    textAlign: 'left',
    paddingBlock: 0,
    paddingInline: primitives['--sanity-space-2'],
    borderCollapse: 'collapse',
  },
  th: {
    padding: primitives['--sanity-space-1'],
  },
  td: {
    paddingBlock: 0,
    paddingInline: primitives['--sanity-space-1'],
  },
  alignEnd: {
    textAlign: 'right',
  },
  projectIdLabel: {
    minWidth: '5rem',
  },
  documentIdRow: {
    minHeight: 33,
  },
  previewUnavailable: {
    padding: primitives['--sanity-space-2'],
  },
  listItemCount: {
    padding: primitives['--sanity-space-3'],
  },
  list: {
    margin: 0,
    padding: 0,
    listStyle: 'none',
  },
})

type DeletionConfirmationDialogBodyProps = Required<ReferringDocuments> & {
  documentTitle: React.ReactNode
  action: 'unpublish' | 'delete'
  onReferenceLinkClick?: () => void
  documentId: string
  documentType: string
  documentVersions: string[]
}

function DocumentTitle({
  documentTitle,
}: {
  children?: React.ReactNode
  documentTitle?: React.ReactNode
}) {
  return documentTitle
}

function StrongDocumentTitle({
  documentTitle,
}: {
  children?: React.ReactNode
  documentTitle?: React.ReactNode
}) {
  return <strong>{documentTitle}</strong>
}

/**
 * The inner part of the `ConfirmDeleteDialog`. This is ran when both the
 * `crossDatasetReferences` and `internalReferences` are loaded.
 */
export function ConfirmDeleteDialogBody({
  crossDatasetReferences,
  internalReferences,
  documentTitle,
  totalCount,
  action,
  datasetNames,
  hasUnknownDatasetNames,
  documentId,
  documentType,
  onReferenceLinkClick,
  documentVersions,
}: DeletionConfirmationDialogBodyProps) {
  const schema = useSchema()
  const toast = useStudioToast()
  const {t} = useTranslation(structureLocaleNamespace)

  const renderPreviewItem = useCallback(
    (item: {_id: string; _type: string}) => {
      const type = schema.get(item._type)
      if (type) {
        return <ReferencePreviewLink type={type} value={item} onClick={onReferenceLinkClick} />
      }

      return (
        // Padding added to match the ReferencePreviewLink styling
        <div {...stylex.props(styles.previewUnavailable)}>
          <SanityDefaultPreview
            icon={UnknownIcon}
            title={t('confirm-delete-dialog.preview-item.preview-unavailable.title')}
            subtitle={t('confirm-delete-dialog.preview-item.preview-unavailable.subtitle', {
              documentId: item._id,
            })}
            layout="default"
          />
        </div>
      )
    },
    [schema, t, onReferenceLinkClick],
  )
  const confirmationMessage = useCallback(
    () => (
      <VStack gap={5}>
        <Text as="p" hasCapsize type="supporting">
          <Translate
            t={t}
            i18nKey="confirm-delete-dialog.confirmation.text"
            context={action}
            values={{count: documentVersions.length}}
            components={{DocumentTitle: StrongDocumentTitle}}
            componentProps={{documentTitle}}
          />
        </Text>
        {action === 'delete' && (
          <VersionsPreviewList documentType={documentType} documentVersions={documentVersions} />
        )}
      </VStack>
    ),
    [t, action, documentTitle, documentType, documentVersions],
  )

  if (internalReferences?.totalCount === 0 && crossDatasetReferences?.totalCount === 0) {
    return confirmationMessage()
  }

  // We do some extra checks to handle cases where you have unavailable dataset
  // name(s) due to permissions, both alone and in combination with known datasets

  // This normalizes one or more undefined dataset names to the catch-all `unavailable`
  const normalizedDatasetNames = [
    ...datasetNames,
    ...(hasUnknownDatasetNames ? ['unavailable'] : []),
  ]

  const datasetSubtitle = t('confirm-delete-dialog.cdr-summary.subtitle', {
    count: normalizedDatasetNames.length,
    datasets: normalizedDatasetNames.join(', '),
    context: hasUnknownDatasetNames && normalizedDatasetNames.length ? 'unavailable' : '',
  })

  return (
    <VStack gap={5}>
      {confirmationMessage()}
      <div>
        <StudioCard borderTop padding={1} />
        <StudioCard padding={3} radius={2} tone="caution" xstyle={styles.noShrink}>
          <HStack>
            <Icon
              aria-hidden="true"
              icon={WarningOutlineIcon}
              xstyle={[styles.icon, styles.cautionIcon]}
            />
            <div {...stylex.props(styles.cautionMessage)}>
              <Text as="div" color="inherit" hasCapsize type="supporting">
                <Translate
                  i18nKey="confirm-delete-dialog.referring-document-count.text"
                  components={{DocumentTitle}}
                  componentProps={{documentTitle}}
                  t={t}
                  values={{count: totalCount}}
                />
              </Text>
            </div>
          </HStack>
        </StudioCard>
      </div>

      <div {...stylex.props(styles.noShrink)}>
        <Text as="div" hasCapsize type="supporting">
          <Translate
            i18nKey="confirm-delete-dialog.referring-documents-descriptor.text"
            t={t}
            context={action}
            components={{DocumentTitle}}
            componentProps={{documentTitle}}
          />
        </Text>
      </div>
      <StudioCard padding={1} radius={2} shadow={1} xstyle={styles.autoFlex}>
        <VStack>
          {internalReferences.totalCount > 0 && (
            <VStack as="ul" gap={2} data-testid="internal-references" xstyle={styles.list}>
              {internalReferences?.references.map((item) => (
                <li key={item._id}>{renderPreviewItem(item)}</li>
              ))}

              {internalReferences.totalCount > internalReferences.references.length && (
                <li {...stylex.props(styles.listItemCount)}>
                  <OtherReferenceCount {...internalReferences} />
                </li>
              )}
            </VStack>
          )}

          {crossDatasetReferences.totalCount > 0 && (
            <details
              data-testid="cross-dataset-references"
              {...stylex.props(
                stylex.defaultMarker(),
                styles.details,
                // only add the border if needed
                internalReferences.totalCount > 0 && styles.detailsBordered,
              )}
            >
              <summary {...stylex.props(styles.summary)}>
                <StudioCard
                  as="a"
                  radius={2}
                  shadow={1}
                  xstyle={[
                    styles.summaryCard,
                    internalReferences.totalCount > 0 && styles.summaryCardSpaced,
                  ]}
                >
                  <HStack align="center" gap={3} xstyle={styles.summaryRow}>
                    <Icon icon={DocumentsIcon} xstyle={[styles.icon, styles.mutedIcon]} />
                    <VStack gap={2}>
                      <Text as="div" hasCapsize maxLines={1} type="supporting">
                        {t('confirm-delete-dialog.cdr-summary.title', {
                          count: normalizedDatasetNames.length,
                          documentCount: t('confirm-delete-dialog.cdr-summary.document-count', {
                            count: crossDatasetReferences.totalCount,
                          }),
                        })}
                      </Text>
                      <Text as="div" color="secondary" hasCapsize maxLines={1} type="supporting">
                        {datasetSubtitle}
                      </Text>
                    </VStack>
                    <div {...stylex.props(styles.chevronWrapper)}>
                      <Icon icon={ChevronDownIcon} xstyle={[styles.icon, styles.mutedIcon]} />
                    </div>
                  </HStack>
                </StudioCard>
              </summary>

              <div {...stylex.props(styles.tableWrapper)}>
                <table {...stylex.props(styles.table)}>
                  <thead>
                    <tr>
                      <th {...stylex.props(styles.th)}>
                        <Text
                          as="div"
                          color="secondary"
                          hasCapsize
                          type="label"
                          xstyle={styles.projectIdLabel}
                        >
                          {t('confirm-delete-dialog.cdr-table.project-id.label')}
                        </Text>
                      </th>
                      <th {...stylex.props(styles.th)}>
                        <Text as="div" color="secondary" hasCapsize type="label">
                          {t('confirm-delete-dialog.cdr-table.dataset.label')}
                        </Text>
                      </th>
                      <th {...stylex.props(styles.th, styles.alignEnd)}>
                        <Text as="div" color="secondary" hasCapsize type="label">
                          {t('confirm-delete-dialog.cdr-table.document-id.label')}
                        </Text>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {crossDatasetReferences.references
                      .filter((reference): reference is Required<typeof reference> => {
                        return 'projectId' in reference
                      })
                      .map(({projectId, datasetName, documentId: referenceId}, index) => (
                        <tr key={`${documentId}-${index}`}>
                          <td {...stylex.props(styles.td)}>
                            <Text as="div" hasCapsize type="supporting">
                              {projectId}
                            </Text>
                          </td>
                          <td {...stylex.props(styles.td)}>
                            <Text as="div" hasCapsize type="supporting">
                              {datasetName || 'unavailable'}
                            </Text>
                          </td>
                          <td {...stylex.props(styles.td, styles.alignEnd)}>
                            <HStack
                              align="center"
                              gap={2}
                              justify="end"
                              xstyle={styles.documentIdRow}
                            >
                              <Text
                                as="div"
                                hasCapsize
                                hasTruncateTooltip={false}
                                maxLines={1}
                                type="supporting"
                              >
                                {referenceId || 'unavailable'}
                              </Text>
                              {referenceId && (
                                <Button
                                  mode="bleed"
                                  icon={CopyIcon}
                                  tooltipProps={{
                                    content: t(
                                      'confirm-delete-dialog.cdr-table.copy-id-button.tooltip',
                                    ),
                                  }}
                                  onClick={() => {
                                    navigator.clipboard.writeText(referenceId).catch(() => {
                                      toast.push({
                                        status: 'error',
                                        title: t(
                                          'confirm-delete-dialog.cdr-table.id-copied-toast.title-failed',
                                        ),
                                      })
                                    })
                                  }}
                                />
                              )}
                            </HStack>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>

                <OtherReferenceCount {...crossDatasetReferences} />
              </div>
            </details>
          )}
        </VStack>
      </StudioCard>
      <div {...stylex.props(styles.noShrink)}>
        <Text as="div" hasCapsize type="supporting">
          <Translate
            i18nKey="confirm-delete-dialog.referential-integrity-disclaimer.text"
            t={t}
            context={action}
            components={{DocumentTitle}}
            componentProps={{documentTitle}}
          />
        </Text>
      </div>
    </VStack>
  )
}
