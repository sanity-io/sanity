import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../../core/astryx'
import {DocumentInspectorErrorBoundary} from '../DocumentInspectorErrorBoundary'

const NOOP = () => undefined
const styles = stylex.create({
  frame: {
    height: 280,
    width: 360,
  },
})

function ThrowingInspector(): never {
  throw new Error('Inspector failed to load')
}

/**
 * Chromatic sentinel for the inspector crash chrome after the ui5
 * Flex/Box/VStack/Text/Icon migration. A child that throws is contained
 * here instead of taking down the structure tool. The header reuses
 * DocumentInspectorHeader with locale copy; the critical card, error
 * message, and retry button are this boundary's own fallback. The
 * message is a fixture (no live inspector). Framed at the inspector
 * panel width so the header and card spacing match production.
 */
export function DocumentInspectorErrorBoundaryStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard border xstyle={styles.frame}>
        <DocumentInspectorErrorBoundary onClose={NOOP}>
          <ThrowingInspector />
        </DocumentInspectorErrorBoundary>
      </StudioCard>
    </TestWrapper>
  )
}
