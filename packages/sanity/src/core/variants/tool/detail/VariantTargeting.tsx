import {Box, Flex, Icon, Text, VStack} from '@sanity/ui'
import {clsx} from 'clsx'
import {Fragment, type ReactNode} from 'react'

import {toneClassName} from '../../../../ui-components/tones/tones'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {variantsLocaleNamespace} from '../../i18n'
import {getVariantConditionIcon} from './variantConditionIcons'
import {conditionIcon, conditionList, targeting} from './VariantTargeting.css'

/**
 * One targeting condition of a variant definition: the dimension it targets and the value it
 * matches, with what to show after it (a mismatch warning, for one).
 *
 * @internal
 */
export interface VariantTargetingCondition {
  name: string
  value: string
  trailing?: ReactNode
}

const CONDITION_COMPONENTS = {Dimension: 'strong', Value: 'strong'} as const

/**
 * The definition's targeting, read as sentences: each condition is "Audience is members", the
 * conditions are joined by "and" (a document must match every one of them), and the priority, the
 * tiebreaker between definitions that match equally, closes the block.
 *
 * @internal
 */
export function VariantTargeting({
  conditions,
  priority,
  variantType,
}: {
  conditions: VariantTargetingCondition[]
  priority: number
  /** Shown only when the workspace has more than one variant type. */
  variantType?: string
}): React.JSX.Element {
  const {t} = useTranslation(variantsLocaleNamespace)

  return (
    <Box
      border
      className={clsx(targeting, toneClassName())}
      data-testid="variant-detail-targeting"
      padding={4}
      radius={3}
    >
      <VStack gap={4}>
        <Text as="h2" size={1} weight="semibold">
          {t('detail.targeting.title')}
        </Text>
        {conditions.length === 0 ? (
          <Text muted size={1} as="div" trim={true}>
            {t('overview.table.no-conditions')}
          </Text>
        ) : (
          <VStack as="ul" className={conditionList} gap={3}>
            {conditions.map(({name, value, trailing}, index) => {
              const DimensionIcon = getVariantConditionIcon(name)
              return (
                <Fragment key={name}>
                  {index > 0 && (
                    // Indented to the text, past the icon column
                    <Box as="li" paddingLeft={5}>
                      <Text muted size={1} weight="medium" as="div" trim={true}>
                        {t('detail.targeting.and')}
                      </Text>
                    </Box>
                  )}
                  <Flex
                    alignItems="center"
                    as="li"
                    data-testid={`variant-targeting-condition-${name}`}
                    gap={3}
                  >
                    <Flex className={conditionIcon} flexShrink={0} justifyContent="center">
                      <Icon icon={DimensionIcon} size={1} muted />
                    </Flex>
                    <Text size={1} as="div" trim={true}>
                      <Translate
                        t={t}
                        i18nKey="detail.targeting.condition"
                        components={CONDITION_COMPONENTS}
                        values={{dimension: capitalize(name), value}}
                      />
                    </Text>
                    {trailing}
                  </Flex>
                </Fragment>
              )
            })}
          </VStack>
        )}
        <VStack gap={2}>
          <Text data-testid="variant-detail-priority" muted size={1} as="div">
            {t('detail.targeting.priority', {priority})}
          </Text>
          {variantType && (
            <Text data-testid="variant-detail-type" muted size={1} as="div" trim={true}>
              {t('detail.targeting.type', {type: variantType})}
            </Text>
          )}
        </VStack>
      </VStack>
    </Box>
  )
}

function capitalize(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1)
}
