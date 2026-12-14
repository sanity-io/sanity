import {VStack} from '@astryxdesign/core/VStack'
import noop from 'lodash-es/noop.js'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../core/astryx'
import {TextWithTone} from '../../../core/components/textWithTone/TextWithTone'
import {presentationUsEnglishLocaleBundle} from '../../i18n'
import {ErrorCard} from '../ErrorCard'
import {ErrorDetails} from '../ErrorDetails'

const FRAME_STYLE = {height: 200}
const MESSAGE = 'Preview iframe failed to load.'

// The editor DocumentPane / DocumentListPane fill the children slot with a
// dev-mode critical card between the message and the action row.
const DEV_DETAILS = (
  <ErrorDetails label="Error details">
    Cannot read properties of undefined (reading &apos;_id&apos;)
  </ErrorDetails>
)

/**
 * Chromatic sentinel for Presentation preview-error chrome after the ui5 Box
 * migration. Retry / continue-anyway / both action rows pair Box wrapping
 * with ghost and critical button tones — a mix TypeScript will not catch —
 * and the children slot shows the Stack gap around a dev-mode details card.
 * Message is a fixture (no live iframe, no timestamps).
 */
export function ErrorCardStory() {
  return (
    <TestWrapper i18nBundles={[presentationUsEnglishLocaleBundle]} schemaTypes={[]}>
      <StudioCard padding={4}>
        <VStack gap={8}>
          <VStack gap={2}>
            <TextWithTone tone="neutral" muted size={1} weight="medium">
              message only
            </TextWithTone>
            <div style={FRAME_STYLE}>
              <ErrorCard message={MESSAGE} />
            </div>
          </VStack>
          <VStack gap={2}>
            <TextWithTone tone="neutral" muted size={1} weight="medium">
              retry
            </TextWithTone>
            <div style={FRAME_STYLE}>
              <ErrorCard message={MESSAGE} onRetry={noop} />
            </div>
          </VStack>
          <VStack gap={2}>
            <TextWithTone tone="neutral" muted size={1} weight="medium">
              continue anyway
            </TextWithTone>
            <div style={FRAME_STYLE}>
              <ErrorCard message={MESSAGE} onContinueAnyway={noop} />
            </div>
          </VStack>
          <VStack gap={2}>
            <TextWithTone tone="neutral" muted size={1} weight="medium">
              retry and continue
            </TextWithTone>
            <div style={FRAME_STYLE}>
              <ErrorCard message={MESSAGE} onContinueAnyway={noop} onRetry={noop} />
            </div>
          </VStack>
          <VStack gap={2}>
            <TextWithTone tone="neutral" muted size={1} weight="medium">
              retry with dev-mode details (editor panes)
            </TextWithTone>
            <div style={{height: 280}}>
              <ErrorCard message={MESSAGE} onRetry={noop}>
                {DEV_DETAILS}
              </ErrorCard>
            </div>
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
