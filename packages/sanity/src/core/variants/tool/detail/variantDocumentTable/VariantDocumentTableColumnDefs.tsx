import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type ReleaseDocument} from '@sanity/client'
import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {ClockIcon} from '@sanity/icons/Clock'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import * as stylex from '@stylexjs/stylex'
// eslint-disable-next-line @sanity/i18n/no-i18next-import -- figure out how to have the linter be fine with importing types-only
import {type TFunction} from 'i18next'
import {type ComponentProps, memo} from 'react'

import {ToneIcon} from '../../../../../ui-components/toneIcon/ToneIcon'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {EditedByCell} from '../../../../components/documentTable/EditedByCell'
import {RelativeTime} from '../../../../components/RelativeTime'
import {useSchema} from '../../../../hooks/useSchema'
import {SanityDefaultPreview} from '../../../../preview/components/SanityDefaultPreview'
import {Headers} from '../../../../releases/tool/components/Table/TableHeader'
import {type Column} from '../../../../releases/tool/components/Table/types'
import {getRowBundleSortKey} from '../releaseLane'
import {type DocumentInVariantGroup} from '../types'
import {getDocumentPreviewTitle} from './getDocumentPreviewTitle'
import {VariantDocumentBundleChips} from './VariantDocumentBundleChips'
import {VariantDocumentPreview} from './VariantDocumentPreview'

const styles = stylex.create({
  // The icons of a status are the 21px glyphs of a text size 1 line
  icon: {
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
  },
  status: {
    display: 'inline-flex',
    fontSize: primitives['--sanity-font-text-1-icon-size'],
    lineHeight: 0,
  },
  inset: {
    paddingInline: primitives['--sanity-space-2'],
  },
  clip: {
    minWidth: 0,
    overflow: 'hidden',
  },
  bundleCell: {
    flex: '0 1 auto',
    minWidth: 0,
    overflow: 'hidden',
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  growMin: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  lastEdited: {
    minWidth: 130,
  },
  tip: {
    padding: primitives['--sanity-space-1'],
  },
  searchCell: {
    paddingBlock: primitives['--sanity-space-1'],
    paddingInlineStart: primitives['--sanity-space-1'],
    paddingInlineEnd: primitives['--sanity-space-2'],
  },
})

// `memoKey` only identifies the row's representative document snapshot — it doesn't change when a
// *sibling* version is added to or removed from `row.versions`, even though that's exactly what the
// preview's primary-bundle badge and its navigation target (both derived from `row.versions` via
// `getPrimaryBundle`) depend on. Without this fingerprint the comparator reports "unchanged" and the
// badge/nav target go stale while the unmemoized "Appears in" chips (rendered outside this memo)
// update correctly — the disagreement the surrounding code comments are meant to prevent.
const versionsFingerprint = (row: DocumentInVariantGroup): string =>
  row.versions.map((v) => `${v.documentId}:${v.bundleId ?? ''}:${v.releaseRef ?? ''}`).join('|')

const MemoVariantDocumentPreview = memo(
  function MemoVariantDocumentPreview({
    row,
    releasesById,
    variantId,
  }: {
    row: DocumentInVariantGroup
    releasesById: Map<string, ReleaseDocument>
    variantId?: string
  }) {
    return <VariantDocumentPreview releasesById={releasesById} row={row} variantId={variantId} />
  },
  (prev, next) =>
    prev.row.memoKey === next.row.memoKey &&
    prev.variantId === next.variantId &&
    prev.releasesById === next.releasesById &&
    versionsFingerprint(prev.row) === versionsFingerprint(next.row),
)

const MemoDocumentType = memo(
  function DocumentType({type}: {type: string}) {
    const schema = useSchema()
    const schemaType = schema.get(type)

    return (
      <Text as="div" hasCapsize type="supporting">
        {schemaType?.title || type}
      </Text>
    )
  },
  (prev, next) => prev.type === next.type,
)

function StatusIcon({
  icon,
  testId,
  tone,
}: {
  icon: ComponentProps<typeof ToneIcon>['icon']
  testId?: string
  tone: ComponentProps<typeof ToneIcon>['tone']
}) {
  return (
    <span {...stylex.props(styles.status)} data-testid={testId}>
      <ToneIcon icon={icon} tone={tone} />
    </span>
  )
}

// Per-row validation status, rendered in its own narrow column so every row answers the same
// question in the same place — a scannable "ready vs. not" rail. A structural column beats an
// inline error-only glyph: because it's always present, an empty-looking cell reads as "checked,
// fine" (a muted check) rather than the ambiguous absence of an inline mark. Errors get the loud
// critical glyph so they pop against the muted checks around them.
function ValidationStatusIndicator({
  datum,
  t,
}: {
  datum: DocumentInVariantGroup
  t: TFunction<'variants'>
}) {
  if (datum.validation.hasError) {
    const validationErrorCount = datum.validation.validation.filter(
      (validation) => validation.level === 'error',
    ).length

    return (
      <Tooltip
        portal
        placement="bottom-end"
        content={
          <Text as="div" color="secondary" hasCapsize type="supporting">
            <HStack align="center" gap={3} xstyle={styles.tip}>
              <StatusIcon icon={ErrorOutlineIcon} tone="critical" />
              {t(
                validationErrorCount === 1
                  ? 'detail.documents.table.validation.error_one'
                  : 'detail.documents.table.validation.error_other',
                {count: validationErrorCount},
              )}
            </HStack>
          </Text>
        }
      >
        <StatusIcon
          icon={ErrorOutlineIcon}
          testId="variant-document-validation-error"
          tone="critical"
        />
      </Tooltip>
    )
  }

  if (datum.validation.isValidating) {
    return (
      <Tooltip
        portal
        placement="bottom-end"
        content={
          <Text as="div" color="secondary" hasCapsize type="supporting">
            <div {...stylex.props(styles.tip)}>
              {t('detail.documents.table.validation.validating')}
            </div>
          </Text>
        }
      >
        <StatusIcon
          icon={ClockIcon}
          testId="variant-document-validation-validating"
          tone="default"
        />
      </Tooltip>
    )
  }

  return (
    <Tooltip
      portal
      placement="bottom-end"
      content={
        <Text as="div" color="secondary" hasCapsize type="supporting">
          <div {...stylex.props(styles.tip)}>{t('detail.documents.table.validation.valid')}</div>
        </Text>
      }
    >
      <StatusIcon
        icon={CheckmarkCircleIcon}
        testId="variant-document-validation-valid"
        tone="positive"
      />
    </Tooltip>
  )
}

// The leading select column (select-all header + row checkboxes) is injected by the shared
// DocumentTable, so it is not defined here.
export const getVariantDocumentTableColumnDefs = (
  t: TFunction<'variants'>,
  variantId: string | undefined,
  releasesById: Map<string, ReleaseDocument>,
): Column<DocumentInVariantGroup>[] => [
  {
    id: 'documentGroup',
    hidden: true,
    width: null,
    sorting: true,
    sortTransform: (row) => row.rowKey ?? row.groupId,
  },
  {
    id: 'bundle',
    // Wider than the old 140 so typical release names ("Compliance Dashboard") render in full;
    // only genuine outliers truncate. The extra room is reclaimed from the Type column below,
    // which only ever holds short schema titles.
    width: 190,
    style: {minWidth: 120, maxWidth: 190},
    sorting: true,
    sortTransform: (row) => getRowBundleSortKey(row, releasesById),
    header: (props) => (
      <HStack {...props.headerProps} paddingBlock={3}>
        <Headers.SortHeaderButton
          paddingLeft={2}
          text={t('detail.documents.table.appears-in')}
          {...props}
        />
      </HStack>
    ),
    cell: ({cellProps, datum}) => (
      <HStack align="center" {...cellProps} xstyle={styles.bundleCell}>
        <div {...stylex.props(styles.clip, styles.inset)}>
          {!datum.isLoading && (
            <VariantDocumentBundleChips versions={datum.versions} releasesById={releasesById} />
          )}
        </div>
      </HStack>
    ),
  },
  {
    id: 'document._type',
    // Trimmed from 160 → 130: schema titles are short, so the freed width goes to "Appears in".
    width: 130,
    style: {minWidth: 110, maxWidth: 130},
    sorting: true,
    header: (props) => (
      <HStack {...props.headerProps} paddingBlock={3}>
        <Headers.SortHeaderButton
          paddingLeft={2}
          text={t('detail.documents.table.type')}
          {...props}
        />
      </HStack>
    ),
    cell: ({cellProps, datum}) => (
      <HStack align="center" {...cellProps}>
        <div {...stylex.props(styles.inset)}>
          {!datum.isLoading && <MemoDocumentType type={datum.document._type} />}
        </div>
      </HStack>
    ),
  },
  {
    // The document preview / title column. Search moved out of this header into the command lane;
    // the header is a plain sortable "Document" label. flex={1} in BOTH header and body (the body
    // cell below is also flex={1}) so this column grows to fill the row — pushing "Edited" to the
    // right edge with no trailing dead space — and keeps the same width whether the table has rows
    // or not. (A content-sized column collapses to its label width when empty and diverges between
    // the independent header and body flexboxes.)
    id: 'search',
    width: null,
    style: {minWidth: 240},
    sorting: true,
    sortTransform: ({document}) => getDocumentPreviewTitle(document).toLowerCase(),
    header: (props) => (
      <HStack {...props.headerProps} paddingBlock={3} xstyle={styles.grow}>
        <Headers.SortHeaderButton
          paddingLeft={2}
          text={t('detail.documents.table.document')}
          {...props}
        />
      </HStack>
    ),
    cell: ({cellProps, datum}) => (
      <HStack {...cellProps} align="center" gap={2} xstyle={[styles.grow, styles.searchCell]}>
        <div {...stylex.props(styles.growMin)}>
          {datum.isLoading ? (
            <SanityDefaultPreview isPlaceholder />
          ) : (
            <MemoVariantDocumentPreview
              releasesById={releasesById}
              row={datum}
              variantId={variantId}
            />
          )}
        </div>
      </HStack>
    ),
  },
  {
    // "Last edited" (relative time) comes BEFORE "Edited by" so this text column sits between the
    // document preview's live-presence avatar and the edited-by avatar — otherwise the two round
    // avatars would neighbour across the column boundary and read as one crowded cluster. Also reads
    // naturally: "last edited 6 days ago, by …".
    id: 'document._updatedAt',
    sorting: true,
    width: 130,
    header: (props) => (
      <HStack {...props.headerProps} paddingBlock={3}>
        <Headers.SortHeaderButton
          paddingLeft={2}
          text={t('detail.documents.table.last-edited')}
          {...props}
        />
      </HStack>
    ),
    cell: ({cellProps, datum}) => (
      <HStack
        {...cellProps}
        align="center"
        paddingBlock={3}
        paddingInline={2}
        xstyle={styles.lastEdited}
      >
        {!datum.isLoading && datum.document._updatedAt && (
          <Text as="div" color="secondary" hasCapsize type="supporting">
            <RelativeTime time={datum.document._updatedAt} useTemporalPhrase minimal />
          </Text>
        )}
      </HStack>
    ),
  },
  {
    // "Edited by" — the person who last edited the document. Its own named column (not just an
    // avatar tucked beside the time) so authorship reads distinctly from live presence, which stays
    // in the document preview. The name collapses to avatar-only when the column is squeezed.
    id: 'editedBy',
    sorting: false,
    width: 170,
    style: {minWidth: 44, maxWidth: 170},
    header: (props) => (
      <HStack {...props.headerProps} align="center" paddingBlock={3} paddingInline={2}>
        <Text as="div" color="secondary" hasCapsize maxLines={1} type="label">
          {t('detail.documents.table.edited-by')}
        </Text>
      </HStack>
    ),
    cell: ({cellProps, datum}) => (
      <HStack {...cellProps} align="center" paddingBlock={3} paddingInline={2}>
        {!datum.isLoading && (
          <EditedByCell documentId={datum.document._id} revision={datum.document._rev} />
        )}
      </HStack>
    ),
  },
  {
    // Validation status trails the row, grouped with the other status/meta columns (edited-by,
    // last-edited) and matching the releases table. A scannable "ready vs. has errors" cell —
    // sortable so a reader can pull error rows to the top. No header label: the glyphs speak for
    // themselves and a text header would overflow the 44px slot.
    id: 'validation',
    width: 44,
    style: {minWidth: 44, maxWidth: 44},
    sorting: true,
    sortTransform: (row) => (row.validation.hasError ? 0 : 1),
    header: (props) => <HStack {...props.headerProps} paddingBlock={3} />,
    cell: ({cellProps, datum}) => (
      <HStack {...cellProps} align="center" justify="center" paddingBlock={3}>
        {!datum.isLoading && <ValidationStatusIndicator datum={datum} t={t} />}
      </HStack>
    ),
  },
]
