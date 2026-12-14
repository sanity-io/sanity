import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'
import {useHotModuleReload} from 'use-hot-module-reload'

import {ErrorBoundary} from '../../../ui-components/errorBoundary/ErrorBoundary'
import {StudioCard} from '../../astryx'
import {SchemaError} from '../../config/SchemaError'
import {isDev} from '../../environment'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {isRecord} from '../../util/isRecord'
import {Alert} from '../components/Alert'

const styles = stylex.create({
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
  stack: {
    color: 'var(--card-fg-color)',
    fontFamily: primitives['--sanity-font-family-mono'],
    fontSize: primitives['--sanity-font-code-1-font-size'],
    lineHeight: primitives['--sanity-font-code-1-line-height'],
    margin: 0,
    maxHeight: '40vh',
    overflow: 'auto',
    whiteSpace: 'pre',
  },
})

/**
 * @internal
 */
interface FormBuilderInputErrorBoundaryProps {
  children: React.ReactNode
}

/**
 * @internal
 */
export function FormBuilderInputErrorBoundary(
  props: FormBuilderInputErrorBoundaryProps,
): React.JSX.Element {
  const {children} = props
  const [{error, info}, setError] = useState<{error: unknown; info: React.ErrorInfo}>({
    error: null,
    info: {},
  })
  const handleRetry = () => setError({error: null, info: {}})

  if (!error) {
    return <ErrorBoundary onCatch={setError}>{children}</ErrorBoundary>
  }

  return <ErrorCard error={error} info={info} onRetry={handleRetry} />
}

/**
 * The error UI is in a separate component to keep the wrapper lightweight,
 * it allows us to use hooks like useTranslation without incurring the cost of it on every form input
 * when there are no errors.
 * @internal
 */
function ErrorCard(props: {error: unknown; info?: React.ErrorInfo; onRetry: () => void}) {
  const {error, info, onRetry} = props

  // If a schema error, rethrow and let the StudioErrorBoundary handle it
  if (error instanceof SchemaError) {
    throw error
  }

  const {t} = useTranslation()
  const message = isRecord(error) && typeof error.message === 'string' && error.message
  const callStack = isRecord(error) && typeof error.stack === 'string' && error.stack
  const componentStack = typeof info?.componentStack === 'string' && info.componentStack

  useHotModuleReload(onRetry)

  return (
    <Alert status="error" title={<>{t('form.error.unhandled-runtime-error.title')}</>}>
      <VStack gap={5}>
        <Text
          as="p"
          type="supporting"
          color="inherit"
          display="block"
          hasCapsize
          xstyle={styles.muted}
        >
          <>{t('form.error.unhandled-runtime-error.error-message', {message})}</>
        </Text>
        {callStack && (
          <div key="call-stack">
            <VStack gap={2}>
              <Text as="p" type="supporting" color="inherit" display="block" hasCapsize>
                <>{t('form.error.unhandled-runtime-error.call-stack.title')}</>
              </Text>
              <StudioCard border radius={2} overflow="auto" padding={4} tone="inherit">
                <pre {...stylex.props(styles.stack)}>{callStack}</pre>
              </StudioCard>
            </VStack>
          </div>
        )}
        {isDev && componentStack && (
          <div key="component-stack">
            <VStack gap={2}>
              <Text as="p" type="supporting" color="inherit" display="block" hasCapsize>
                <>{t('form.error.unhandled-runtime-error.component-stack.title')}</>
              </Text>
              <StudioCard border radius={2} overflow="auto" padding={4} tone="inherit">
                <pre {...stylex.props(styles.stack)}>{componentStack}</pre>
              </StudioCard>
            </VStack>
          </div>
        )}
      </VStack>
    </Alert>
  )
}
