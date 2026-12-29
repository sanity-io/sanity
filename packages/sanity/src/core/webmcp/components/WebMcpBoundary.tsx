import {type ReactNode, Suspense, useState} from 'react'

import {ErrorBoundary} from '../../../ui-components/errorBoundary/ErrorBoundary'

interface WebMcpBoundaryProps {
  children: ReactNode
}

/**
 * Keeps a failure in WebMCP, such as a chunk that does not load, from reaching the Studio. Every
 * Studio gets WebMCP without asking for it, so it must never take one down.
 *
 * @internal
 */
export const WebMcpBoundary = ({children}: WebMcpBoundaryProps) => {
  const [hasFailed, setHasFailed] = useState(false)

  if (hasFailed) return null

  return (
    <ErrorBoundary
      onCatch={({error}) => {
        console.error('WebMCP is off until the Studio is reloaded', error)
        setHasFailed(true)
      }}
    >
      <Suspense fallback={null}>{children}</Suspense>
    </ErrorBoundary>
  )
}
