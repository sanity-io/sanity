import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ResetIcon} from '@sanity/icons/Reset'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type CrossDatasetReferenceValue} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {iconSizeStyles, iconToneStyles, textToneStyles} from '../arrays/common/typography'

const styles = stylex.create({
  iconBox: {
    flex: 'none',
  },
  icon: {
    margin: '-0.3125rem -0.3125rem -0.3125rem -0.375rem',
  },
  gapBottom: {
    marginBottom: primitives['--sanity-space-4'],
  },
  link: {
    color: 'var(--card-link-color)',
    fontSize: 'inherit',
    lineHeight: 'inherit',
    textDecoration: 'none',
  },
})

type Props = {
  value?: CrossDatasetReferenceValue
  onClearValue?: () => void
}

function DocumentationLink({children}: {children?: React.ReactNode}) {
  return (
    <Link
      href="https://www.sanity.io/docs/cross-dataset-references"
      rel="noopener noreferrer"
      target="_blank"
      xstyle={styles.link}
    >
      {children}
    </Link>
  )
}

export function DisabledFeatureWarning({value, onClearValue}: Props) {
  const hasRef = useMemo(() => Boolean(value?._ref), [value?._ref])
  const {t} = useTranslation()

  const description = (
    <Translate
      t={t}
      i18nKey="inputs.reference.cross-dataset.feature-disabled-description"
      components={{DocumentationLink}}
    />
  )

  return (
    <StudioCard
      tone="caution"
      padding={4}
      border
      radius={2}
      data-testid="alert-cross-dataset-reference-feature-disabled"
    >
      <HStack gap={5} xstyle={hasRef ? styles.gapBottom : undefined}>
        <div {...stylex.props(styles.iconBox)}>
          <Icon
            icon={WarningOutlineIcon}
            size="md"
            xstyle={[iconSizeStyles.size1, iconToneStyles.caution, styles.icon]}
          />
        </div>
        <VStack gap={3}>
          <Text
            as="h2"
            display="block"
            type="supporting"
            weight="medium"
            hasCapsize
            xstyle={textToneStyles.caution}
          >
            {t('inputs.reference.cross-dataset.feature-unavailable-title')}
          </Text>
          {hasRef && (
            <VStack gap={3}>
              <Text as="p" type="supporting" hasCapsize xstyle={textToneStyles.caution}>
                {description}
              </Text>
              <Text as="p" type="supporting" hasCapsize xstyle={textToneStyles.caution}>
                {t('inputs.reference.cross-dataset.feature-disabled-actions')}
              </Text>
            </VStack>
          )}
          {!hasRef && (
            <Text as="p" type="supporting" hasCapsize xstyle={textToneStyles.caution}>
              {description}
            </Text>
          )}
        </VStack>
      </HStack>
      {onClearValue && hasRef && (
        <Button
          icon={ResetIcon}
          mode="ghost"
          onClick={onClearValue}
          text={t('inputs.reference.action.clear')}
          width="fill"
        />
      )}
    </StudioCard>
  )
}
