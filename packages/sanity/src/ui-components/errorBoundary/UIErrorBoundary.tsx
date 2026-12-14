import {Component, type ErrorInfo, type PropsWithChildren, type ReactNode} from 'react'

/** @internal */
export type UIErrorBoundaryProps = PropsWithChildren<{
  onCatch: (params: {error: Error; info: ErrorInfo}) => void
}>

interface UIErrorBoundaryState {
  error: Error | null
}

/**
 * Catches errors from its children, reports them to `onCatch`, and shows the error message in
 * their place.
 *
 * @internal
 */
export class UIErrorBoundary extends Component<UIErrorBoundaryProps, UIErrorBoundaryState> {
  state: UIErrorBoundaryState = {error: null}

  static getDerivedStateFromError(error: Error): UIErrorBoundaryState {
    return {error}
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onCatch({error, info})
  }

  render(): ReactNode {
    const {error} = this.state

    if (error) {
      const message = typeof error?.message === 'string' ? error.message : 'Error'

      return (
        <pre data-ui="ErrorBoundary">
          <code>{message}</code>
        </pre>
      )
    }

    return this.props.children
  }
}
