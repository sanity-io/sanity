import {
  Component,
  type ErrorInfo,
  type PropsWithChildren,
  type ReactNode,
  use,
  useCallback,
} from 'react'
import {WorkspaceContext} from 'sanity/_singletons'

import {Code} from '../../kit'

export type ErrorBoundaryProps = PropsWithChildren<{
  onCatch: (params: {error: Error; info: ErrorInfo}) => void
}>

interface BaseErrorBoundaryState {
  error: Error | null
}

/**
 * Catches render errors in its children, reports them through `onCatch` and renders the error
 * message in their place. There is no reset: remount it (change its `key`) to try again.
 */
class BaseErrorBoundary extends Component<ErrorBoundaryProps, BaseErrorBoundaryState> {
  state: BaseErrorBoundaryState = {error: null}

  static getDerivedStateFromError(error: Error): BaseErrorBoundaryState {
    return {error}
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onCatch({error, info})
  }

  render(): ReactNode {
    const {error} = this.state
    if (error) return <Code>{error.message}</Code>
    return this.props.children
  }
}

/**
 * ErrorBoundary component that catches errors and uses onUncaughtError config property
 * It also calls the onCatch prop if it exists.
 */
export function ErrorBoundary({onCatch, ...rest}: ErrorBoundaryProps): React.JSX.Element {
  // Read the context directly: there is no workspace above the workspace loader, and that must not throw
  const workspace = use(WorkspaceContext)

  const handleCatch = useCallback(
    ({error: caughtError, info: caughtInfo}: {error: Error; info: React.ErrorInfo}) => {
      // Send the error to the workspace if it has an onUncaughtError method

      // Workaround for React Compiler not yet fully supporting try/catch/finally syntax
      const run = () => {
        workspace?.onUncaughtError?.(caughtError, caughtInfo)
      }
      try {
        run()
      } catch (e) {
        e.message = `Encountered an additional error when calling custom "onUncaughtError()": ${e.message}`
        console.error(e)
      }

      // Call the onCatch prop if it exists
      onCatch?.({error: caughtError, info: caughtInfo})
    },
    [workspace, onCatch],
  )

  return <BaseErrorBoundary {...rest} onCatch={handleCatch} />
}
