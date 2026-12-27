import {lazy, Suspense} from 'react'
import {definePlugin, type LayoutProps} from 'sanity'

const StudioDiagnosticsBridge = lazy(() => import('./StudioDiagnosticsBridge.lazy'))

function DiagnosticsBridgeLayout(props: LayoutProps) {
  return (
    <>
      <Suspense fallback={null}>
        <StudioDiagnosticsBridge />
      </Suspense>
      {props.renderDefault(props)}
    </>
  )
}

/**
 * Exposes `window.__sanityStudioDiagnostics` so the e2e failure fixture
 * (e2e/helpers/failureDiagnostics.ts) can capture a Studio diagnostics report
 * from tests that fail — see `captureStudioDiagnosticsOnFailure`. The bridge
 * loads after sign-in; the fixture waits for it to appear.
 */
export const diagnosticsBridge = definePlugin({
  name: 'e2e-diagnostics-bridge',
  studio: {
    components: {
      layout: DiagnosticsBridgeLayout,
    },
  },
})
