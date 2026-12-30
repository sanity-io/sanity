/* oxlint-disable @sanity/i18n/no-attribute-string-literals */
/* oxlint-disable i18next/no-literal-string */
import {Component, type PropsWithChildren} from 'react'
import {Box, Button, Code, Container, Heading, VStack} from 'ui5'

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
      <Box height="100%" overflow="auto" paddingX={4} paddingY={[4, 5, 6, 7]} tone="critical">
        <Container size={3}>
          <VStack gap={4}>
            <div>
              <Button
                // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
                level="secondary"
                onClick={withCacheClear ? this.handleRetryWithCacheClear : this.handleRetryRender}
                text={withCacheClear ? 'Clear cache and retry' : 'Retry'}
              />
            </div>

            <Heading as="h2" trim>
              An error occurred
            </Heading>

            <Box border overflow="auto" padding={4} radius={2}>
              <VStack gap={4}>
                {message && (
                  <Code size={1} trim>
                    <strong>Error: {message}</strong>
                  </Code>
                )}
              </VStack>
            </Box>
          </VStack>
        </Container>
      </Box>
    )
  }
}
