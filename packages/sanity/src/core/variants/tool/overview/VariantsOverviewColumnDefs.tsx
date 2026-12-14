import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {StateLink} from 'sanity/router'

import {StudioCard} from '../../../astryx'
import {useTranslation, type UseTranslationResponse} from '../../../i18n/hooks/useTranslation'
import {Headers} from '../../../releases/tool/components/Table/TableHeader'
import {type Column, type VisibleColumn} from '../../../releases/tool/components/Table/types'
import {VariantDetailLinkClicked} from '../../__telemetry__/variants.telemetry'
import {ConditionMismatchIndicator} from '../../components/ConditionMismatchIndicator'
import {ConditionsMigrationIndicator} from '../../components/ConditionsMigrationIndicator'
import {useVariantConditionMismatches} from '../../hooks/useVariantConditions'
import {variantsLocaleNamespace} from '../../i18n'
import {type SystemVariant} from '../../types'
import {getVariantType} from '../../util/variantType'
import {getVariantId, getVariantConditionsText, getVariantTitle} from '../util'

const styles = stylex.create({
  titleCell: {
    flexBasis: '0%',
    flexGrow: 1,
    paddingBlock: primitives['--sanity-space-1'],
    paddingInlineStart: primitives['--sanity-space-3'],
    paddingInlineEnd: primitives['--sanity-space-2'],
  },
  titleCellLoading: {
    flexBasis: '0%',
    flexGrow: 1,
    paddingBlock: primitives['--sanity-space-2'],
    paddingInlineStart: primitives['--sanity-space-3'],
    paddingInlineEnd: primitives['--sanity-space-2'],
  },
  link: {
    flex: 1,
  },
  // min-width: 0 lets the flex child shrink below its content width so a long name truncates with
  // a trailing ellipsis instead of overflowing on narrow viewports
  texts: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  titleText: {
    color: 'var(--card-fg-color)',
  },
  conditionsText: {
    color: 'var(--card-muted-fg-color)',
  },
  indicator: {
    paddingTop: primitives['--sanity-space-2'],
  },
  titleHeader: {
    flexBasis: '0%',
    flexGrow: 1,
    paddingInlineStart: primitives['--sanity-space-3'],
    paddingInlineEnd: primitives['--sanity-space-2'],
  },
})

/**
 * A variant row in the overview table, with its live document count attached.
 *
 * `documentCount` is `undefined` while the count is being fetched and `null` when it could
 * not be fetched.
 *
 * @internal
 */
export interface TableVariant extends SystemVariant {
  documentCount?: number | null
}

const VariantDocumentsCell: VisibleColumn<TableVariant>['cell'] = ({cellProps, datum}) => {
  if (datum.isLoading || datum.documentCount === undefined) {
    return (
      <HStack {...cellProps} align="center" paddingBlock={3} paddingInline={2}>
        <Skeleton height={primitives['--sanity-font-text-1-line-height']} radius={1} width="4ch" />
      </HStack>
    )
  }

  return (
    <HStack {...cellProps} align="center" paddingBlock={3} paddingInline={2}>
      <Text as="div" color="secondary" hasCapsize type="supporting">
        {datum.documentCount === null ? '-' : datum.documentCount}
      </Text>
    </HStack>
  )
}

const VariantTitleCell: VisibleColumn<TableVariant>['cell'] = ({cellProps, datum: variant}) => {
  const {t} = useTranslation(variantsLocaleNamespace)
  const telemetry = useTelemetry()
  const mismatches = useVariantConditionMismatches(variant.conditions, getVariantType(variant))

  const encodedVariantId = getVariantId(variant._id)

  if (variant.isLoading) {
    return (
      <VStack {...cellProps} gap={2} xstyle={styles.titleCellLoading}>
        <Skeleton height={primitives['--sanity-font-text-1-line-height']} radius={1} width="16ch" />
        <Skeleton height={primitives['--sanity-font-text-1-line-height']} radius={1} width="32ch" />
      </VStack>
    )
  }

  const conditionsText = getVariantConditionsText(variant.conditions)

  return (
    <div {...cellProps} {...stylex.props(styles.titleCell)}>
      <HStack align="center" gap={3}>
        <StudioCard
          as={StateLink}
          state={{variantId: encodedVariantId}}
          onClick={() => telemetry.log(VariantDetailLinkClicked, {location: 'variants_overview'})}
          data-as="a"
          padding={2}
          radius={2}
          tone="inherit"
          xstyle={styles.link}
        >
          <HStack align="center" gap={3}>
            <VStack gap={2} xstyle={styles.texts}>
              <Text
                as="div"
                hasCapsize
                hasTruncateTooltip={false}
                maxLines={1}
                type="label"
                xstyle={styles.titleText}
              >
                {getVariantTitle(variant)}
              </Text>
              <Text
                as="div"
                hasCapsize
                hasTruncateTooltip={false}
                maxLines={1}
                type="supporting"
                xstyle={styles.conditionsText}
              >
                {conditionsText || t('overview.table.no-conditions')}
              </Text>
            </VStack>
          </HStack>
        </StudioCard>
        {mismatches.length > 0 ? (
          <div {...stylex.props(styles.indicator)}>
            <ConditionMismatchIndicator mismatches={mismatches} />
          </div>
        ) : null}
        {variant.needsMigration ? (
          <div {...stylex.props(styles.indicator)}>
            <ConditionsMigrationIndicator />
          </div>
        ) : null}
      </HStack>
    </div>
  )
}

export function variantsOverviewColumnDefs(
  t: UseTranslationResponse<'variants', undefined>['t'],
  showTypeColumn: boolean,
): Column<TableVariant>[] {
  return [
    {
      id: 'metadata.title',
      sorting: true,
      width: null,
      style: {minWidth: 'min(50%, calc(100vw - 80px))'},
      header: (props) => (
        <HStack {...props.headerProps} paddingBlock={3} xstyle={styles.titleHeader}>
          <Headers.SortHeaderButton {...props} text={t('overview.table.variant')} />
        </HStack>
      ),
      cell: VariantTitleCell,
      sortTransform: (variant) => getVariantTitle(variant),
    },
    ...(showTypeColumn
      ? [
          {
            id: 'metadata.type',
            sorting: true,
            width: 140,
            header: ({headerProps}) => (
              <HStack {...headerProps} paddingBlock={3}>
                <Headers.BasicHeader text={t('overview.table.type')} />
              </HStack>
            ),
            cell: ({cellProps, datum: variant}) => (
              <HStack {...cellProps} align="center" paddingBlock={3} paddingInline={2}>
                <Text as="div" color="secondary" hasCapsize type="supporting">
                  {variant.isLoading ? '' : getVariantType(variant)}
                </Text>
              </HStack>
            ),
            sortTransform: (variant) => getVariantType(variant),
          } satisfies Column<TableVariant>,
        ]
      : []),
    {
      id: 'documentCount',
      sorting: false,
      width: 120,
      header: ({headerProps}) => (
        <HStack {...headerProps} paddingBlock={3}>
          <Headers.BasicHeader text={t('overview.table.documents')} />
        </HStack>
      ),
      cell: VariantDocumentsCell,
    },
  ]
}
