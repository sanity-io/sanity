// oxlint-disable-next-line @sanity/i18n/no-i18next-import -- figure out how to have the linter be fine with importing types-only
import {type TFunction} from 'i18next'

import {Flex} from '../../../../ui-kit'
import {type SystemVariant} from '../../../variants/types'
import {getPublishDateFromRelease} from '../../util/util'
import {Headers} from '../components/Table/TableHeader'
import {type Column, type SortDirection} from '../components/Table/types'
import {ScheduledDraftDocumentPreview} from './columnCells/ScheduledDraftDocumentPreview'
import {ScheduledDraftMetadataCell} from './columnCells/ScheduledDraftMetadataCell'
import {ScheduledDraftVariantCell} from './columnCells/ScheduledDraftVariantCell'
import {ScheduledDraftWarningCell} from './columnCells/ScheduledDraftWarningCell'
import {type Mode} from './queryParamUtils'
import {type TableRelease} from './ReleasesOverview'

export const scheduledDraftsOverviewColumnDefs: (
  t: TFunction<'releases'>,
  releaseGroupMode: Mode,
  options?: {
    /** Present when variants are enabled: adds the "Variant" column. */
    variantsById?: Map<string, SystemVariant>
    variantsLoading?: boolean
  },
) => Column<TableRelease>[] = (t, releaseGroupMode, options) => {
  const variantsById = options?.variantsById
  const variantsLoading = Boolean(options?.variantsLoading)

  return [
    ...(variantsById
      ? [
          {
            id: 'variant',
            sorting: false,
            width: 180,
            style: {minWidth: 120, maxWidth: 180},
            header: (props) => (
              <Flex {...props.headerProps} paddingX={2} paddingY={3}>
                <Headers.BasicHeader text={t('table-header.variant')} />
              </Flex>
            ),
            cell: ({cellProps, datum}) => (
              <ScheduledDraftVariantCell
                release={datum}
                cellProps={cellProps}
                variantsById={variantsById}
                variantsLoading={variantsLoading}
              />
            ),
          } satisfies Column<TableRelease>,
        ]
      : []),
    {
      id: 'documentPreview',
      sorting: false,
      width: null,
      style: {flex: 1},
      header: (props) => (
        <Flex {...props.headerProps} paddingLeft={2} paddingRight={2} paddingY={3}>
          <Headers.BasicHeader text={t('table-header.document')} />
        </Flex>
      ),
      cell: ScheduledDraftDocumentPreview,
    },
    {
      id: 'publishAt',
      sorting: true,
      // An archived scheduled draft shows when it was published, which is not always its scheduled
      // `publishAt`, and one archived before it ran has no `publishAt` at all
      ...(releaseGroupMode === 'archived'
        ? {
            sortTransform: (release: TableRelease, direction: SortDirection) =>
              getPublishDateFromRelease(release)?.getTime() ??
              (direction === 'asc' ? Infinity : -Infinity),
          }
        : {}),
      width: 300,
      header: (props) => (
        <Flex {...props.headerProps} paddingY={3} paddingX={2}>
          <Headers.SortHeaderButton
            {...props}
            text={
              releaseGroupMode === 'archived'
                ? t('table-header.scheduled-draft.published-at')
                : releaseGroupMode === 'paused'
                  ? t('table-header.intended-for')
                  : t('table-header.scheduled-for')
            }
          />
        </Flex>
      ),
      cell: ScheduledDraftMetadataCell,
    },
    {
      id: 'warning',
      sorting: false,
      width: 40,
      header: ({headerProps}) => <Flex {...headerProps} paddingY={3} />,
      cell: ScheduledDraftWarningCell,
    },
  ]
}
