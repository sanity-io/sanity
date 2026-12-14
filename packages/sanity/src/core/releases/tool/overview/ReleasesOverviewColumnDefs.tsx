import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
// oxlint-disable-next-line @sanity/i18n/no-i18next-import -- figure out how to have the linter be fine with importing types-only
import {type TFunction} from 'i18next'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../../astryx'
import {RelativeTime} from '../../../components/RelativeTime'
import {getIsScheduledDateInPast} from '../../util/getIsScheduledDateInPast'
import {getPublishDateFromRelease} from '../../util/util'
import {ReleaseTime} from '../components/ReleaseTime'
import {Headers} from '../components/Table/TableHeader'
import {type Column} from '../components/Table/types'
import {ReleaseColumnValidationLoading} from './columnCells/ReleaseColumnValidationLoading'
import {ReleaseDocumentsCounter} from './columnCells/ReleaseDocumentsCounter'
import {ReleaseNameCell} from './columnCells/ReleaseName'
import {type Mode} from './queryParamUtils'
import {type TableRelease} from './ReleasesOverview'

const layout = stylex.create({
  pill: {borderRadius: '9999px'},
  flexLayout: {paddingLeft: 52, flexBasis: '0%', flexGrow: 1},
})

export const RELEASES_OVERVIEW_TITLE_COLUMN_MIN_WIDTH = 200

const RELEASES_OVERVIEW_TITLE_COLUMN_STYLE = {
  minWidth: RELEASES_OVERVIEW_TITLE_COLUMN_MIN_WIDTH,
} as const

const enableColumnFormMode =
  (currentMode: Mode) => (column: Column<TableRelease>, expectedMode: Mode | 'all') => {
    if (!currentMode) throw new Error('currentMode is required')
    if (expectedMode === 'all' || expectedMode === currentMode) {
      return column
    }
    return undefined
  }

export const releasesOverviewColumnDefs: (
  t: TFunction<'releases'>,
  releaseGroupMode: Mode,
) => Column<TableRelease>[] = (t, releaseGroupMode) => {
  const checkColumnMode = enableColumnFormMode(releaseGroupMode)
  return [
    checkColumnMode(
      {
        id: 'metadata.title',
        sorting: true,
        width: null,
        style: RELEASES_OVERVIEW_TITLE_COLUMN_STYLE,
        header: (props) => (
          <HStack
            paddingBlock={3}
            paddingInlineEnd={2}
            {...props.headerProps}
            xstyle={layout.flexLayout}
          >
            <Headers.SortHeaderButton {...props} text={t('table-header.title')} />
          </HStack>
        ),
        cell: ReleaseNameCell,
      },
      'all',
    ),
    checkColumnMode(
      {
        id: 'publishAt',
        sorting: true,
        sortTransform: (release) => {
          if (release.metadata.releaseType === 'undecided') return Infinity

          const publishDate = getPublishDateFromRelease(release)

          if (release.metadata.releaseType === 'asap' || !publishDate) return 0
          return new Date(publishDate).getTime()
        },
        width: 280,
        header: (props) => (
          <HStack paddingBlock={3} {...props.headerProps}>
            <Headers.SortHeaderButton text={t('table-header.when')} {...props} />
          </HStack>
        ),
        cell: ({cellProps, datum: release}) => {
          if (release.isLoading) return null

          return (
            <HStack align="center" gap={2} paddingInline={2} paddingBlock={3} {...cellProps}>
              <ReleaseTime release={release} />
            </HStack>
          )
        },
      },
      'active',
    ),
    // This is a hidden column only used for sorting when
    // no other sort column is selected (the default state)
    checkColumnMode(
      {
        id: 'lastActivity',
        hidden: true,
        sorting: true,
        width: 100,
        sortTransform: ({publishedAt, _updatedAt}) => {
          // the default sort is always descending, so -Infinity pushes missing values to end
          const lastActivity = publishedAt ?? _updatedAt

          return lastActivity ? new Date(lastActivity).getTime() : -Infinity
        },
      },
      'archived',
    ),
    checkColumnMode(
      {
        id: 'publishedAt',
        sorting: true,
        sortTransform: (release, direction) => {
          if (release.state !== 'published') {
            if (direction === 'asc') return Infinity
            return -Infinity
          }
          if (!release.publishedAt) return release._updatedAt
          return new Date(release.publishedAt).getTime()
        },
        width: 250,
        header: (props) => (
          <HStack paddingBlock={3} {...props.headerProps}>
            <Headers.SortHeaderButton text={t('table-header.published-at')} {...props} />
          </HStack>
        ),
        cell: ({cellProps, datum: release}) => (
          <HStack align="center" gap={2} paddingInline={2} paddingBlock={3} {...cellProps}>
            <Text as="div" hasCapsize type="supporting" color="secondary">
              {release.publishedAt ? (
                // Assuming releases are not updated after archiving.
                // If we realize this is miss leading for customers and they have edited the release after archiving
                // we can use the history endpoint to get the archived change.
                <RelativeTime time={release.publishedAt} useTemporalPhrase minimal />
              ) : (
                '-'
              )}
            </Text>
          </HStack>
        ),
      },
      'archived',
    ),
    checkColumnMode(
      {
        id: '_updatedAt',
        sorting: true,
        sortTransform: (release, direction) => {
          if (release.state !== 'archived') {
            if (direction === 'asc') return Infinity
            return -Infinity
          }

          return new Date(release._updatedAt).getTime()
        },
        width: 250,
        header: (props) => (
          <HStack paddingBlock={3} {...props.headerProps}>
            <Headers.SortHeaderButton text={t('table-header.archivedAt')} {...props} />
          </HStack>
        ),
        cell: ({cellProps, datum: release}) => (
          <HStack align="center" gap={2} paddingInline={2} paddingBlock={3} {...cellProps}>
            <Text as="div" hasCapsize type="supporting" color="secondary">
              {release.state === 'archived' ? (
                // Assuming releases are not updated after archiving.
                // If we later realize this is miss leading for customers and they have edited the release after archiving
                // we can use the history endpoint to get the archived change.
                <RelativeTime time={release._updatedAt} useTemporalPhrase minimal />
              ) : (
                '-'
              )}
            </Text>
          </HStack>
        ),
      },
      'archived',
    ),
    checkColumnMode(
      {
        id: 'documentsMetadata.updatedAt',
        sorting: true,
        width: 150,
        header: (props) => (
          <HStack paddingBlock={3} {...props.headerProps}>
            <Headers.SortHeaderButton text={t('table-header.edited')} {...props} />
          </HStack>
        ),
        cell: ({datum: {documentsMetadata, _updatedAt}, cellProps}) => {
          const updatedAtDate = documentsMetadata?.updatedAt ?? _updatedAt
          return (
            <HStack align="center" gap={2} paddingInline={2} paddingBlock={3} {...cellProps}>
              <Text as="div" hasCapsize type="supporting" color="secondary">
                {updatedAtDate ? (
                  <RelativeTime time={updatedAtDate} useTemporalPhrase minimal />
                ) : (
                  '-'
                )}
              </Text>
            </HStack>
          )
        },
      },
      'active',
    ),
    checkColumnMode(
      {
        id: 'error',
        sorting: false,
        width: 40,
        header: ({headerProps}) => <HStack paddingBlock={3} {...headerProps} />,
        cell: ({datum, cellProps}) => {
          const {error, state} = datum
          const hasError = typeof error !== 'undefined' && state === 'active'
          const hasWarning = state === 'active' && getIsScheduledDateInPast(datum)

          return (
            <HStack
              align="center"
              gap={2}
              paddingInline={2}
              paddingBlock={3}
              {...cellProps}
              data-testid="error-indicator"
            >
              {hasError && (
                <Tooltip
                  content={
                    <Text as="div" hasCapsize type="supporting">
                      {t('failed-publish-title')}
                    </Text>
                  }
                  portal
                >
                  <Icon
                    icon={ErrorOutlineIcon}
                    color="error"
                    size="md"
                    style={{margin: '-0.375rem'}}
                  />
                </Tooltip>
              )}
              {hasWarning && (
                <Tooltip
                  content={
                    <Text as="div" hasCapsize type="supporting">
                      {t('passed-intended-publish-date')}
                    </Text>
                  }
                  portal
                >
                  <Icon
                    icon={WarningOutlineIcon}
                    color="warning"
                    size="md"
                    style={{margin: '-0.375rem'}}
                  />
                </Tooltip>
              )}
            </HStack>
          )
        },
      },
      'all',
    ),
    checkColumnMode(
      {
        id: 'documentCount',
        sorting: false,
        width: 120,
        header: ({headerProps}) => (
          <HStack paddingBlock={3} {...headerProps}>
            <Headers.BasicHeader text={t('table-header.documents')} />
          </HStack>
        ),
        cell: ({
          datum: {isDeleted, state, finalDocumentStates, documentsMetadata, _id},
          cellProps,
        }) => {
          return (
            <HStack align="center" gap={2} paddingInline={2} paddingBlock={3} {...cellProps}>
              {state === 'active' && <ReleaseColumnValidationLoading releaseId={_id} />}

              {/**
               * Show a checkmark for scheduled releases
               * A scheduled release can't be anything other than valid
               * Since it can't be edited via the API or the UI
               * However we should still gives a visual indicator of that instead of showing nothing
               */}
              {state === 'scheduled' && (
                <StudioCard
                  padding={0}
                  tone="neutral"
                  style={{
                    background: 'transparent',
                  }}
                  xstyle={layout.pill}
                >
                  <HStack gap={2}>
                    <Text as="div" hasCapsize type="supporting">
                      <Tooltip content={t('summary.all-documents-validated')}>
                        <Icon icon={CheckmarkCircleIcon} size="md" style={{margin: '-0.375rem'}} />
                      </Tooltip>
                    </Text>
                  </HStack>
                </StudioCard>
              )}

              {!isDeleted && (
                <>
                  <ReleaseDocumentsCounter
                    documentCount={
                      state === 'archived' || state === 'published'
                        ? finalDocumentStates?.length
                        : documentsMetadata?.documentCount
                    }
                  />
                </>
              )}
            </HStack>
          )
        },
      },
      'all',
    ),
  ].filter(filterNull)
}

// type guard to filter out undefined and null values
function filterNull<T>(value: T | undefined | null): value is T {
  return Boolean(value)
}
