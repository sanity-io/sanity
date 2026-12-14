import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../../i18n'
import {VariantIllustration} from '../resources/VariantIllustration'

const styles = stylex.create({
  root: {
    alignItems: 'center',
    flexBasis: '0%',
    flexGrow: 1,
    maxWidth: '18.75rem',
    paddingBottom: primitives['--sanity-space-5'],
  },
})

interface VariantsEmptyStateProps {
  createVariantButton?: React.ReactNode
}

const VARIANTS_DOCUMENTATION_URL = 'https://www.sanity.io/docs/content-variants'

export const VariantsEmptyState = ({createVariantButton}: VariantsEmptyStateProps) => {
  const {t} = useTranslation(variantsLocaleNamespace)

  return (
    <VStack align="center" data-testid="variants-empty-state" gap={3} xstyle={styles.root}>
      <VariantIllustration />
      <Text as="h2" data-testid="no-variants-info-text" hasCapsize type="label" weight="semibold">
        {t('overview.title')}
      </Text>
      <Text as="div" color="secondary" hasCapsize justify="center" type="supporting">
        {t('overview.empty-state.description')}
      </Text>
      <HStack gap={2}>
        {createVariantButton}
        <Button
          aria-label={t('overview.action.documentation.aria-label')}
          as="a"
          href={VARIANTS_DOCUMENTATION_URL}
          target="_blank"
          mode="ghost"
          text={t('overview.action.documentation')}
        />
      </HStack>
    </VStack>
  )
}
