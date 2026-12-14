import {VStack} from '@astryxdesign/core/VStack'
import {type SanityDocument} from '@sanity/types'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {TextWithTone} from '../../../../components/textWithTone/TextWithTone'
import {LinkToCanvasDiff} from '../LinkToCanvasDiff'

const DRAFT: SanityDocument = {
  _id: 'drafts.story-canvas-doc',
  _type: 'author',
  _rev: 'rev1',
  _createdAt: '2026-01-01T00:00:00.000Z',
  _updatedAt: '2026-01-01T00:00:00.000Z',
}

/**
 * Chromatic sentinel for the canvas link-confirm warning: ui5 Box padding on
 * the critical card and draft/published version chips. Mapped document is
 * omitted so DocumentDiff (schema-dependent) is not rendered. Motion fade-in
 * is past Chromatic's delay. Shared with Storybook via a thin CSF wrapper.
 */
export function LinkToCanvasDiffStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 480}}>
        <VStack gap={2}>
          <TextWithTone tone="default" muted size={1} weight="medium">
            draft to published chips
          </TextWithTone>
          <LinkToCanvasDiff originalDocument={DRAFT} mappedDocument={undefined} />
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
