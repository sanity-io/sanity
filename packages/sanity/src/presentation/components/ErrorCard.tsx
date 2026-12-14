import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'
import {useTranslation} from 'sanity/i18n'

import {StudioCard, type StudioCardProps} from '../../core/astryx'
import {TextWithTone} from '../../core/components/textWithTone/TextWithTone'
import {Button} from '../../ui-components/button/Button'
import {presentationLocaleNamespace} from '../i18n'

const styles = stylex.create({
  card: {
    height: '100%',
  },
  flex: (flex: number) => ({
    flex,
  }),
  content: {
    alignItems: 'center',
    display: 'flex',
    height: '100%',
    justifyContent: 'center',
  },
  container: {
    boxSizing: 'border-box',
    marginInline: 'auto',
    maxWidth: primitives['--sanity-container-0'],
    width: '100%',
  },
})

export type ErrorCardProps = {
  children?: ReactNode
  title?: string
  message: string
  continueAnywayText?: string
  onRetry?: () => void
  onContinueAnyway?: () => void
  /** The flex shorthand of the card, when it sits in a flex container. */
  flex?: number
} & Omit<StudioCardProps, 'children' | 'title'>

export function ErrorCard(props: ErrorCardProps): React.JSX.Element {
  const {
    children,
    title,
    message,
    continueAnywayText,
    onRetry,
    onContinueAnyway,
    flex,
    xstyle,
    ...restProps
  } = props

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
    <StudioCard
      {...restProps}
      xstyle={[styles.card, flex !== undefined && styles.flex(flex), xstyle]}
    >
      <div {...stylex.props(styles.content)}>
        <VStack padding={5} xstyle={styles.container}>
          <VStack gap={5}>
            <VStack gap={3}>
              <TextWithTone tone="neutral" size={1} weight="semibold">
                {title ?? t('error-card.title')}
              </TextWithTone>
              <TextWithTone tone="neutral" muted size={1}>
                {message}
              </TextWithTone>
            </VStack>

            {children}

            {onRetry && onContinueAnyway ? (
              <HStack gap={2} wrap="wrap">
                {retryButton}
                {continueAnywayButton}
              </HStack>
            ) : onRetry ? (
              <div>{retryButton}</div>
            ) : onContinueAnyway ? (
              <div>{continueAnywayButton}</div>
            ) : null}
          </VStack>
        </VStack>
      </div>
    </StudioCard>
  )
}
