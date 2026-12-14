import {Component, type PropsWithChildren} from 'react'
/* oxlint-disable @sanity/i18n/no-attribute-string-literals */
/* oxlint-disable i18next/no-literal-string */
import {
  Button,
  Card,
  Code,
  Container,
  Heading,
  VStack,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import {clearLocalStorage} from '../util/localStorage'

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
      <Card
        height="fill"
        overflow="auto"
        paddingY={[4, 5, 6, 7]}
        paddingX={4}
        sizing="border"
        tone="critical"
      >
        <Container size={3}>
          <VStack gap={4}>
            <div>
              <Button
                padding={2}
                onClick={withCacheClear ? this.handleRetryWithCacheClear : this.handleRetryRender}
                text={withCacheClear ? 'Clear cache and retry' : 'Retry'}
              />
            </div>

            <Heading as="h2" trim>
              An error occurred
            </Heading>

            <Card border radius={2} overflow="auto" padding={4} tone="inherit">
              <VStack gap={4}>
                {message && (
                  <Code size={1} trim>
                    <strong>Error: {message}</strong>
                  </Code>
                )}
              </VStack>
            </Card>
          </VStack>
        </Container>
      </Card>
    )
  }
}
