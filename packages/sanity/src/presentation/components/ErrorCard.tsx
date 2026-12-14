import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'
import {useTranslation} from 'sanity/i18n'

import {Box, Card, type CardProps, Container, Flex, Inline, Text, VStack} from '../../kit'
import {Button} from '../../ui-components/button/Button'
import {presentationLocaleNamespace} from '../i18n'

const styles = stylex.create({
  // The kit maps `height="fill"` to `stretch`, which does not fill a block parent here. v4's `fill` is `100%`.
  card: {height: '100%'},
})

export function ErrorCard(
  props: {
    children?: ReactNode
    title?: string
    message: string
    continueAnywayText?: string
    onRetry?: () => void
    onContinueAnyway?: () => void
  } & CardProps,
): React.JSX.Element {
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
    <Card height="fill" xstyle={styles.card} {...restProps}>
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
              <Inline gap={2}>
                {retryButton}
                {continueAnywayButton}
              </Inline>
            ) : onRetry ? (
              <Box>{retryButton}</Box>
            ) : onContinueAnyway ? (
              <Box>{continueAnywayButton}</Box>
            ) : null}
          </VStack>
        </Container>
      </Flex>
    </Card>
  )
}
