import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Fragment, type ReactNode} from 'react'

import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {variantsLocaleNamespace} from '../../i18n'
import {getVariantConditionIcon} from './variantConditionIcons'

const styles = stylex.create({
  card: {
    maxWidth: 640,
  },
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  // Indented to the text, past the icon column
  join: {
    paddingInlineStart: primitives['--sanity-space-5'],
  },
  iconColumn: {
    display: 'flex',
    flexShrink: 0,
    justifyContent: 'center',
    width: 20,
  },
  icon: {
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
    color: 'var(--card-muted-fg-color)',
  },
})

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
    <StudioCard
      border
      data-testid="variant-detail-targeting"
      padding={4}
      radius={3}
      tone="default"
      xstyle={styles.card}
    >
      <VStack gap={5}>
        <Text as="h2" type="label" weight="semibold">
          {t('detail.targeting.title')}
        </Text>
        {conditions.length === 0 ? (
          <Text as="div" color="secondary" hasCapsize type="supporting">
            {t('overview.table.no-conditions')}
          </Text>
        ) : (
          <VStack as="ul" gap={3} xstyle={styles.list}>
            {conditions.map(({name, value, trailing}, index) => {
              const DimensionIcon = getVariantConditionIcon(name)
              return (
                <Fragment key={name}>
                  {index > 0 && (
                    // Indented to the text, past the icon column
                    <li {...stylex.props(styles.join)}>
                      <Text as="div" color="secondary" hasCapsize type="label">
                        {t('detail.targeting.and')}
                      </Text>
                    </li>
                  )}
                  <HStack
                    align="center"
                    as="li"
                    data-testid={`variant-targeting-condition-${name}`}
                    gap={3}
                  >
                    <div {...stylex.props(styles.iconColumn)}>
                      <Icon icon={DimensionIcon} xstyle={styles.icon} />
                    </div>
                    <Text as="div" hasCapsize type="supporting">
                      <Translate
                        t={t}
                        i18nKey="detail.targeting.condition"
                        components={CONDITION_COMPONENTS}
                        values={{dimension: capitalize(name), value}}
                      />
                    </Text>
                    {trailing}
                  </HStack>
                </Fragment>
              )
            })}
          </VStack>
        )}
        <VStack gap={2}>
          <Text as="div" color="secondary" data-testid="variant-detail-priority" type="supporting">
            {t('detail.targeting.priority', {priority})}
          </Text>
          {variantType && (
            <Text
              as="div"
              color="secondary"
              data-testid="variant-detail-type"
              hasCapsize
              type="supporting"
            >
              {t('detail.targeting.type', {type: variantType})}
            </Text>
          )}
        </VStack>
      </VStack>
    </StudioCard>
  )
}

function capitalize(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1)
}
