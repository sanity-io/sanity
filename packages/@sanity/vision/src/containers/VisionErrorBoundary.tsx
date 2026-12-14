/* oxlint-disable @sanity/i18n/no-attribute-string-literals */
/* oxlint-disable i18next/no-literal-string */
import {Button} from '@astryxdesign/core/Button'
import {Code} from '@astryxdesign/core/Code'
import {Heading} from '@astryxdesign/core/Heading'
import {VStack} from '@astryxdesign/core/VStack'
import {media, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Component, type PropsWithChildren} from 'react'

import {VisionCard} from '../ui/VisionCard'
import {clearLocalStorage} from '../util/localStorage'

const styles = stylex.create({
  root: {
    height: '100%',
    paddingInline: primitives['--sanity-space-4'],
    paddingBlock: {
      default: primitives['--sanity-space-4'],
      [media.media0]: primitives['--sanity-space-5'],
      [media.media1]: primitives['--sanity-space-6'],
      [media.media2]: primitives['--sanity-space-7'],
    },
  },
  container: {
    marginInline: 'auto',
    maxWidth: primitives['--sanity-container-3'],
  },
  message: {
    display: 'block',
    fontSize: primitives['--sanity-font-code-1-font-size'],
    lineHeight: primitives['--sanity-font-code-1-line-height'],
    overflowWrap: 'anywhere',
    whiteSpace: 'pre-wrap',
  },
})

/**
 * @internal
 */
export type VisionErrorBoundaryProps = PropsWithChildren

/**
 * @internal
 */
interface VisionErrorBoundaryState {
  error: string | null
  numRetries: number
}

/**
 * @internal
 */
export class VisionErrorBoundary extends Component<
  VisionErrorBoundaryProps,
  VisionErrorBoundaryState
> {
  constructor(props: VisionErrorBoundaryProps) {
    super(props)
    this.state = {error: null, numRetries: 0}
  }

  static getDerivedStateFromError(error: unknown) {
    // oxlint-disable-next-line restrict-template-expressions - @TODO use new Error(msg, {cause: error}) instead of casting to string, and console.error() the full error
    return {error: error instanceof Error ? error.message : `${error}`}
  }

  handleRetryRender = () => {
    this.setState((prev) => ({error: null, numRetries: prev.numRetries + 1}))
  }

  handleRetryWithCacheClear = () => {
    clearLocalStorage()
    this.handleRetryRender()
  }

  render() {
    if (!this.state.error) {
      return this.props.children
    }

    const message = this.state.error
    const withCacheClear = this.state.numRetries > 0

    return (
      <VisionCard overflow="auto" tone="critical" xstyle={styles.root}>
        <div {...stylex.props(styles.container)}>
          <VStack gap={5}>
            <div>
              <Button
                label={withCacheClear ? 'Clear cache and retry' : 'Retry'}
                onClick={withCacheClear ? this.handleRetryWithCacheClear : this.handleRetryRender}
              />
            </div>

            <Heading hasCapsize level={2}>
              An error occurred
            </Heading>

            <VisionCard border overflow="auto" padding={4} radius={2} tone="inherit">
              <VStack gap={5}>
                {message && (
                  <Code color="inherit" xstyle={styles.message}>
                    <strong>Error: {message}</strong>
                  </Code>
                )}
              </VStack>
            </VisionCard>
          </VStack>
        </div>
      </VisionCard>
    )
  }
}
