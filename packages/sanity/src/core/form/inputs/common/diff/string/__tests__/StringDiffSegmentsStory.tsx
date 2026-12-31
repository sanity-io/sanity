import {type StringDiffSegment} from '@sanity/diff'
import {Card} from '@sanity/ui'
import {type ReactNode} from 'react'
import {Text, VStack} from 'ui5'

import {type ProvenanceDiffAnnotation} from '../../../../../store/types/diff'
import {DeletedSegment, InsertedSegment} from '../segments'
import {stringDiffContainerStyles} from '../styles.css'

const REMOVED: StringDiffSegment<ProvenanceDiffAnnotation> = {
  type: 'stringSegment',
  action: 'removed',
  text: 'old title',
  annotation: {provenance: {bundle: 'published'}},
}

const ADDED_UNTONED: StringDiffSegment<ProvenanceDiffAnnotation> = {
  type: 'stringSegment',
  action: 'added',
  text: 'new title',
  annotation: {provenance: {}},
}

const ADDED_DRAFTS: StringDiffSegment<ProvenanceDiffAnnotation> = {
  type: 'stringSegment',
  action: 'added',
  text: 'draft title',
  annotation: {provenance: {bundle: 'drafts'}},
}

const ADDED_PUBLISHED: StringDiffSegment<ProvenanceDiffAnnotation> = {
  type: 'stringSegment',
  action: 'added',
  text: 'published title',
  annotation: {provenance: {bundle: 'published'}},
}

function Line({children}: {children: ReactNode}) {
  return (
    <div className={stringDiffContainerStyles}>
      <Text size={1} as="div" trim={true}>
        {children}
      </Text>
    </div>
  )
}

/**
 * Chromatic sentinel for Portable Text / string-input diff decorations after
 * the Panda CSS migration: deleted `del` (critical, strike-through via
 * `data-text`), inserted `ins` without a tone, drafts (caution), and
 * published (positive). Fixture copy only.
 */
export function StringDiffSegmentsStory() {
  return (
    <Card padding={4} style={{maxWidth: 480}}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            removed
          </Text>
          <Line>
            Hello <DeletedSegment segment={REMOVED} /> world
          </Line>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            added · no provenance
          </Text>
          <Line>
            Hello <InsertedSegment segment={ADDED_UNTONED}>new title</InsertedSegment> world
          </Line>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            added · drafts
          </Text>
          <Line>
            Hello <InsertedSegment segment={ADDED_DRAFTS}>draft title</InsertedSegment> world
          </Line>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            added · published
          </Text>
          <Line>
            Hello <InsertedSegment segment={ADDED_PUBLISHED}>published title</InsertedSegment> world
          </Line>
        </VStack>
      </VStack>
    </Card>
  )
}
