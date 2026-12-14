import {Text, Flex} from '@sanity/ui'

import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../../i18n'
import {VariantIllustration} from '../resources/VariantIllustration'
import {emptyState} from './VariantsEmptyState.css'

interface VariantsEmptyStateProps {
  createVariantButton?: React.ReactNode
}

const VARIANTS_DOCUMENTATION_URL = 'https://www.sanity.io/docs/content-variants'

export const VariantsEmptyState = ({createVariantButton}: VariantsEmptyStateProps) => {
  const {t} = useTranslation(variantsLocaleNamespace)

  return (
    <Flex
      alignItems="center"
      className={emptyState}
      data-testid="variants-empty-state"
      flexBasis="0%"
      flexGrow={1}
      flexDirection="column"
      gap={3}
      paddingBottom={5}
    >
      <VariantIllustration />
      <Text as="h2" size={1} weight="semibold" data-testid="no-variants-info-text" trim={true}>
        {t('overview.title')}
      </Text>
      <Text size={1} muted align="center" as="div" trim={true}>
        {t('overview.empty-state.description')}
      </Text>
      <Flex gap={2}>
        {createVariantButton}
        <Button
          aria-label={t('overview.action.documentation.aria-label')}
          as="a"
          href={VARIANTS_DOCUMENTATION_URL}
          target="_blank"
          mode="ghost"
          text={t('overview.action.documentation')}
        />
      </Flex>
    </Flex>
  )
}
