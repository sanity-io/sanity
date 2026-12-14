import noop from 'lodash-es/noop.js'
import {Box, Code, Eyebrow, Text, VStack} from '@sanity/ui'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {presentationUsEnglishLocaleBundle} from '../../i18n'
import {ErrorCard} from '../ErrorCard'

const FRAME_STYLE = {height: 200}
const MESSAGE = 'Preview iframe failed to load.'

// The editor DocumentPane / DocumentListPane fill the children slot with a
// dev-mode critical card between the message and the action row.
const DEV_DETAILS = (
  <Box padding={3} radius={2} tone="critical">
    <VStack gap={3}>
      <Eyebrow muted size={0} tone="critical" as="div" trim>
        Error details
      </Eyebrow>
      <Code size={1} trim>
        Cannot read properties of undefined (reading &apos;_id&apos;)
      </Code>
    </VStack>
  </Box>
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
      <Box tone="default" padding={4}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              message only
            </Text>
            <div style={FRAME_STYLE}>
              <ErrorCard message={MESSAGE} />
            </div>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              retry
            </Text>
            <div style={FRAME_STYLE}>
              <ErrorCard message={MESSAGE} onRetry={noop} />
            </div>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              continue anyway
            </Text>
            <div style={FRAME_STYLE}>
              <ErrorCard message={MESSAGE} onContinueAnyway={noop} />
            </div>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              retry and continue
            </Text>
            <div style={FRAME_STYLE}>
              <ErrorCard message={MESSAGE} onContinueAnyway={noop} onRetry={noop} />
            </div>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              retry with dev-mode details (editor panes)
            </Text>
            <div style={{height: 280}}>
              <ErrorCard message={MESSAGE} onRetry={noop}>
                {DEV_DETAILS}
              </ErrorCard>
            </div>
          </VStack>
        </VStack>
      </Box>
    </TestWrapper>
  )
}
