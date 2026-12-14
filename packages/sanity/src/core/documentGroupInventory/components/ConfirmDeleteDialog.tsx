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
import {getPublishedId} from '@sanity/id-utils'
import * as stylex from '@stylexjs/stylex'
import {useSelector} from '@xstate/react'
import {type ComponentType, type ReactNode, useCallback, useMemo} from 'react'
import {type ActorRefFromLogic} from 'xstate'

import {Button} from '../../../ui-components/button/Button'
import {Dialog} from '../../../ui-components/dialog/Dialog'
import {StudioCard, useStudioToast} from '../../astryx'
import {useSchema} from '../../hooks/useSchema'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'
import {Translate} from '../../i18n/Translate'
import {SanityDefaultPreview} from '../../preview/components/SanityDefaultPreview'
import {
  type CrossDatasetReferences,
  type deletionMachine,
  type InternalReferences,
} from '../machines/deletionMachine'
import {type selectionMachine} from '../machines/selectionMachine'
import {
  type DocumentGroupInventoryComponents,
  type DocumentGroupInventoryReferencePreviewLinkProps,
} from '../types'
import {OtherReferenceCount} from './OtherReferenceCount'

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
    marginInlineStart: 'auto',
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
    inlineSize: '100%',
    textAlign: 'start',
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
    textAlign: 'end',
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

const EMPTY_INTERNAL_REFERENCES: InternalReferences = {totalCount: 0, references: []}
const EMPTY_CROSS_DATASET_REFERENCES: CrossDatasetReferences = {totalCount: 0, references: []}

function DocumentTitle({documentTitle}: {children?: ReactNode; documentTitle?: ReactNode}) {
  return documentTitle
}

interface Props {
  documentId: string
  documentType: string
  deletionRef: ActorRefFromLogic<typeof deletionMachine>
  selectionRef: ActorRefFromLogic<typeof selectionMachine>
  portalElementName: string
  components: DocumentGroupInventoryComponents
}

export const ConfirmDeleteDialog: ComponentType<Props> = ({
  documentId,
  documentType,
  deletionRef,
  selectionRef,
  portalElementName,
  components,
}) => {
  const {t} = useTranslation(studioLocaleNamespace)
  const {DocTitle, ReferencePreviewLink, VersionsPreviewList} = components

  const variantIds = useSelector(selectionRef, ({context}) => context.selectedIds)

  const internalReferences =
    useSelector(deletionRef, ({context}) => context.internalReferences) ?? EMPTY_INTERNAL_REFERENCES

  const crossDatasetReferences =
    useSelector(deletionRef, ({context}) => context.crossDatasetReferences) ??
    EMPTY_CROSS_DATASET_REFERENCES

  const datasetNames = useSelector(deletionRef, ({context}) => context.datasetNames)

  const hasUnknownDatasetNames = useSelector(
    deletionRef,
    ({context}) => context.hasUnknownDatasetNames,
  )
  const warnIncomingReferences = useSelector(deletionRef, (snapshot) =>
    snapshot.hasTag('warnIncomingReferences'),
  )
  const isDeletionError = useSelector(deletionRef, (snapshot) =>
    snapshot.matches({active: {deletion: 'error'}}),
  )

  const deletionError = useSelector(deletionRef, ({context}) => context.error)
  const error = isDeletionError ? deletionError : undefined

  const canConfirmDeletion = useSelector(deletionRef, (snapshot) =>
    snapshot.can({type: 'delete.confirm'}),
  )

  const subjectCount = variantIds.size
  const subject = t('document-group.subject.version', {count: subjectCount})

  const totalCount = internalReferences.totalCount + crossDatasetReferences.totalCount

  const documentTitle = (
    <DocTitle
      document={useMemo(
        () => ({
          _id: documentId,
          _type: documentType,
        }),
        [documentId, documentType],
      )}
    />
  )

  return (
    <Dialog
      id="confirmVariantDeletion"
      width={1}
      portal={portalElementName}
      header={t('document-group.delete.title', {count: subjectCount, subject})}
      footer={{
        cancelButton: {
          onClick: () => deletionRef.send({type: 'delete.cancel'}),
          text: t('document-group.delete.cancel-button.text'),
        },
        confirmButton: {
          text: t('document-group.delete.confirm-button.text'),
          onClick: () => deletionRef.send({type: 'delete.confirm'}),
          disabled: !canConfirmDeletion,
        },
      }}
      onClose={() => deletionRef.send({type: 'delete.cancel'})}
    >
      <VStack gap={5}>
        {error ? (
          <StudioCard tone="critical" padding={3}>
            <Text as="div" color="inherit" hasCapsize type="supporting">
              {t('document-group.delete.error.message')}
            </Text>
          </StudioCard>
        ) : null}
        <VersionsPreviewList documentType={documentType} documentVersions={[...variantIds]} />
        {warnIncomingReferences && (
          <>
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
                      i18nKey="document-group.delete.referring-document-count.text"
                      components={{DocumentTitle}}
                      componentProps={{documentTitle}}
                      t={t}
                      values={{count: totalCount}}
                    />
                  </Text>
                </div>
              </HStack>
            </StudioCard>
            <References
              documentId={documentId}
              documentTitle={documentTitle}
              internalReferences={internalReferences}
              crossDatasetReferences={crossDatasetReferences}
              datasetNames={datasetNames}
              hasUnknownDatasetNames={hasUnknownDatasetNames}
              ReferencePreviewLink={ReferencePreviewLink}
            />
          </>
        )}
      </VStack>
    </Dialog>
  )
}

interface ReferencesProps {
  documentId: string
  documentTitle: ReactNode
  internalReferences: InternalReferences
  crossDatasetReferences: CrossDatasetReferences
  datasetNames: string[]
  hasUnknownDatasetNames: boolean
  onReferenceLinkClick?: () => void
  ReferencePreviewLink: ComponentType<DocumentGroupInventoryReferencePreviewLinkProps>
}

const References: ComponentType<ReferencesProps> = ({
  documentId,
  documentTitle,
  internalReferences,
  crossDatasetReferences,
  datasetNames,
  hasUnknownDatasetNames,
  onReferenceLinkClick,
  ReferencePreviewLink,
}) => {
  const schema = useSchema()
  const toast = useStudioToast()
  const {t} = useTranslation(studioLocaleNamespace)

  const renderPreviewItem = useCallback(
    (item: {_id: string; _type: string}) => {
      const type = schema.get(item._type)
      if (type) {
        return <ReferencePreviewLink type={type} value={item} onClick={onReferenceLinkClick} />
      }

      return (
        <div {...stylex.props(styles.previewUnavailable)}>
          <SanityDefaultPreview
            icon={UnknownIcon}
            title={t('document-group.delete.preview-item.preview-unavailable.title')}
            subtitle={t('document-group.delete.preview-item.preview-unavailable.subtitle', {
              documentId: item._id,
            })}
            layout="default"
          />
        </div>
      )
    },
    [schema, t, onReferenceLinkClick, ReferencePreviewLink],
  )

  if (internalReferences.totalCount === 0 && crossDatasetReferences.totalCount === 0) {
    return null
  }

  // We do some extra checks to handle cases where you have unavailable dataset
  // name(s) due to permissions, both alone and in combination with known datasets.
  // This normalizes one or more undefined dataset names to the catch-all `unavailable`.
  const normalizedDatasetNames = [
    ...datasetNames,
    ...(hasUnknownDatasetNames ? ['unavailable'] : []),
  ]

  const datasetSubtitle = t('document-group.delete.cdr-summary.subtitle', {
    count: normalizedDatasetNames.length,
    datasets: normalizedDatasetNames.join(', '),
    context: hasUnknownDatasetNames && normalizedDatasetNames.length ? 'unavailable' : '',
  })

  return (
    <>
      <div {...stylex.props(styles.noShrink)}>
        <Text as="div" hasCapsize type="supporting">
          <Translate
            i18nKey="document-group.delete.referring-documents-descriptor.text"
            t={t}
            components={{DocumentTitle}}
            componentProps={{documentTitle}}
          />
        </Text>
      </div>
      <StudioCard padding={1} radius={2} shadow={1} xstyle={styles.autoFlex}>
        <VStack>
          {internalReferences.totalCount > 0 && (
            <VStack as="ul" gap={2} data-testid="internal-references" xstyle={styles.list}>
              {internalReferences.references.map((item) => (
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
                    <Icon icon={DocumentsIcon} xstyle={styles.icon} />
                    <VStack gap={2}>
                      <Text as="div" hasCapsize maxLines={1} type="supporting">
                        {t('document-group.delete.cdr-summary.title', {
                          count: normalizedDatasetNames.length,
                          documentCount: t('document-group.delete.cdr-summary.document-count', {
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
                          {t('document-group.delete.cdr-table.project-id.label')}
                        </Text>
                      </th>
                      <th {...stylex.props(styles.th)}>
                        <Text as="div" color="secondary" hasCapsize type="label">
                          {t('document-group.delete.cdr-table.dataset.label')}
                        </Text>
                      </th>
                      <th {...stylex.props(styles.th, styles.alignEnd)}>
                        <Text as="div" color="secondary" hasCapsize type="label">
                          {t('document-group.delete.cdr-table.document-id.label')}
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
                                      'document-group.delete.cdr-table.copy-id-button.tooltip',
                                    ),
                                  }}
                                  onClick={() => {
                                    navigator.clipboard.writeText(referenceId).catch(() => {
                                      toast.push({
                                        status: 'error',
                                        title: t(
                                          'document-group.delete.cdr-table.id-copied-toast.title-failed',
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
    </>
  )
}
