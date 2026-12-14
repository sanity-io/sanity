import {Component, type ErrorInfo, type PropsWithChildren, type ReactNode} from 'react'

/**
 * @public
 */
export type ErrorBoundaryProps = PropsWithChildren<{
  onCatch: (params: {error: Error; info: ErrorInfo}) => void
}>

/**
 * @public
 */
export interface ErrorBoundaryState {
  error: Error | null
}

/**
 * Catches errors thrown while rendering its children, reports them to `onCatch` and renders the
 * error message in their place.
 *
 * @public
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {error: null}

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {error}
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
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
