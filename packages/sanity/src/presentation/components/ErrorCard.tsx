import {type ComponentProps, type ReactNode} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Text, Container, Flex, Box, VStack} from '@sanity/ui'

import {Button} from '../../ui-components/button/Button'
import {presentationLocaleNamespace} from '../i18n'

/** @internal */
export type ErrorCardProps = {
  children?: ReactNode
  title?: string
  message: string
  continueAnywayText?: string
  onRetry?: () => void
  onContinueAnyway?: () => void
} & Omit<ComponentProps<typeof Box>, 'as' | 'children' | 'title' | 'tone'>

export function ErrorCard(props: ErrorCardProps): React.JSX.Element {
  const {children, title, message, continueAnywayText, onRetry, onContinueAnyway, ...restProps} =
    props

  const {t} = useTranslation(presentationLocaleNamespace)

  const retryButton = (
    <Button mode="ghost" onClick={onRetry} text={t('error-card.retry-button.text')} />
  )
  const continueAnywayButton = (
    <Button
      mode="ghost"
      tone="critical"
      onClick={onContinueAnyway}
      text={continueAnywayText ?? t('error-card.continue-button.text')}
    />
  )

  return (
    <Box tone="default" height="100%" {...restProps}>
      <Flex alignItems="center" height="100%" justifyContent="center">
        <Container padding={4} size={0}>
          <VStack gap={4}>
            <VStack gap={3}>
              <Text size={1} weight="semibold" as="div" trim={true}>
                {title ?? t('error-card.title')}
              </Text>
              <Text muted size={1} as="div" trim={true}>
                {message}
              </Text>
            </VStack>

            {children}

            {onRetry && onContinueAnyway ? (
              <Flex gap={2} flexWrap="wrap" alignItems="center">
                {retryButton}
                {continueAnywayButton}
              </Flex>
            ) : onRetry ? (
              <Box>{retryButton}</Box>
            ) : onContinueAnyway ? (
              <Box>{continueAnywayButton}</Box>
            ) : null}
          </VStack>
        </Container>
      </Flex>
    </Box>
  )
}
