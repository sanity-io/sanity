import {useTelemetry} from '@sanity/telemetry/react'
import {Text, Flex, Box, VStack} from '@sanity/ui'
import {StateLink} from 'sanity/router'

import {Skeleton} from '../../../../ui-components/skeleton/Skeleton'
import {PreviewCard} from '../../../components/previewCard/PreviewCard'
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
      <Flex {...cellProps} alignItems="center" paddingX={2} paddingY={3}>
        <Text size={1} as="div" trim={true}>
          <Skeleton animated radius={1} style={{width: '4ch'}} />
        </Text>
      </Flex>
    )
  }

  return (
    <Flex {...cellProps} alignItems="center" paddingX={2} paddingY={3}>
      <Text muted size={1} as="div" trim={true}>
        {datum.documentCount === null ? '-' : datum.documentCount}
      </Text>
    </Flex>
  )
}

const VariantTitleCell: VisibleColumn<TableVariant>['cell'] = ({cellProps, datum: variant}) => {
  const {t} = useTranslation(variantsLocaleNamespace)
  const telemetry = useTelemetry()
  const mismatches = useVariantConditionMismatches(variant.conditions, getVariantType(variant))

  const encodedVariantId = getVariantId(variant._id)

  if (variant.isLoading) {
    return (
      <Box {...cellProps} flexBasis="0%" flexGrow={1} paddingLeft={3} paddingRight={2} paddingY={2}>
        <VStack gap={2}>
          <Text size={1} weight="medium" as="div" trim={true}>
            <Skeleton animated radius={1} style={{width: '16ch'}} />
          </Text>
          <Text muted size={1} as="div" trim={true}>
            <Skeleton animated radius={1} style={{width: '32ch'}} />
          </Text>
        </VStack>
      </Box>
    )
  }

  const conditionsText = getVariantConditionsText(variant.conditions)

  return (
    <Box {...cellProps} flexBasis="0%" flexGrow={1} paddingLeft={3} paddingRight={2} paddingY={1}>
      <Flex alignItems="center" gap={3}>
        <PreviewCard
          as={StateLink}
          state={{variantId: encodedVariantId}}
          onClick={() => telemetry.log(VariantDetailLinkClicked, {location: 'variants_overview'})}
          data-as="a"
          flex={1}
          padding={2}
          radius={2}
          tone="inherit"
        >
          <Flex alignItems="center" gap={3}>
            {/* min-width: 0 lets the flex child shrink below its content width so a long name
                truncates with a trailing ellipsis instead of overflowing on narrow viewports. */}
            <Flex flexBasis="0%" flexGrow={1} gap={2} minWidth="0" flexDirection="column">
              <Text
                size={1}
                truncate={1}
                weight="medium"
                as="div"
                trim={true}
                style={{color: 'var(--card-fg-color)'}}
              >
                {getVariantTitle(variant)}
              </Text>
              <Text
                muted
                size={1}
                truncate={1}
                as="div"
                trim={true}
                style={{color: 'var(--card-muted-fg-color)'}}
              >
                {conditionsText || t('overview.table.no-conditions')}
              </Text>
            </Flex>
          </Flex>
        </PreviewCard>
        {mismatches.length > 0 ? (
          <Box paddingTop={2}>
            <ConditionMismatchIndicator mismatches={mismatches} />
          </Box>
        ) : null}
        {variant.needsMigration ? (
          <Box paddingTop={2}>
            <ConditionsMigrationIndicator />
          </Box>
        ) : null}
      </Flex>
    </Box>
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
        <Flex
          {...props.headerProps}
          flexBasis="0%"
          flexGrow={1}
          paddingLeft={3}
          paddingRight={2}
          paddingY={3}
        >
          <Headers.SortHeaderButton {...props} text={t('overview.table.variant')} />
        </Flex>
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
              <Flex {...headerProps} paddingY={3}>
                <Headers.BasicHeader text={t('overview.table.type')} />
              </Flex>
            ),
            cell: ({cellProps, datum: variant}) => (
              <Flex {...cellProps} alignItems="center" paddingX={2} paddingY={3}>
                <Text muted size={1} as="div" trim={true}>
                  {variant.isLoading ? '' : getVariantType(variant)}
                </Text>
              </Flex>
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
        <Flex {...headerProps} paddingY={3}>
          <Headers.BasicHeader text={t('overview.table.documents')} />
        </Flex>
      ),
      cell: VariantDocumentsCell,
    },
  ]
}
