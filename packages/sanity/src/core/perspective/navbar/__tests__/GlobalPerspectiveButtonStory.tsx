import {VStack} from '@astryxdesign/core/VStack'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Caption} from '../../../../ui-components/__tests__/storyLayout'
import {StudioCard} from '../../../astryx'
import {VariantMark} from '../../../variants/components/VariantMark'
import {GlobalPerspectiveButton} from '../GlobalPerspectiveButton'

/** The selected chip only needs the control mounted; the story does not change selection. */
function handleClearPerspective() {
  return undefined
}

/**
 * The shared navbar perspective chip in its two states. With no perspective
 * selected the chip is the trigger alone ("Default"). Once one is selected
 * the clear control sits beside the label. `TestWrapper` supplies studio i18n
 * so that control's label resolves to "Clear selection". The glyph is the
 * variants navbar icon, the only caller so far.
 */
export function GlobalPerspectiveButtonStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 360}}>
        <VStack align="start" gap={5}>
          <VStack align="start" gap={2}>
            <Caption weight="medium">No selection</Caption>
            <div data-testid="global-perspective-button-idle">
              <GlobalPerspectiveButton icon={<VariantMark />} text="Default" />
            </div>
          </VStack>
          <VStack align="start" gap={2}>
            <Caption weight="medium">Selected</Caption>
            <div data-testid="global-perspective-button-selected">
              <GlobalPerspectiveButton
                handleClearPerspective={handleClearPerspective}
                icon={<VariantMark />}
                text="Norwegian market"
              />
            </div>
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
