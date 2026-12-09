import {
  // oxlint-disable-next-line no-restricted-imports
  ErrorBoundary as UIErrorBoundary,
  type ErrorBoundaryProps as UIErrorBoundaryProps,
} from '@sanity/ui'
import {useCallback, use} from 'react'
import {WorkspaceContext} from 'sanity/_singletons'

export type ErrorBoundaryProps = UIErrorBoundaryProps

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

  return <UIErrorBoundary {...rest} onCatch={handleCatch} />
}
