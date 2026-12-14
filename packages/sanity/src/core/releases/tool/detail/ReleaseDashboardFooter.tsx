import {HStack} from '@astryxdesign/core/HStack'
import {type ReleaseDocument} from '@sanity/client'
import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../../astryx'
import {ReleaseMenuButton} from '../components/ReleaseMenuButton/ReleaseMenuButton'
import {type ReleaseEvent} from './events/types'
import {ReleaseActionButton} from './ReleaseActionButton'
import {ReleaseStatusItems} from './ReleaseStatusItems'
import {type DocumentInRelease} from './types'

const layout = stylex.create({
  flexnone: {flex: 'none'},
  marginInline8: {marginInline: 8},
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
  flexLayout: {flexBasis: 'auto', flexGrow: 0, flexShrink: 0},
})

export function ReleaseDashboardFooter(props: {
  documents: DocumentInRelease[]
  release: ReleaseDocument
  events: ReleaseEvent[]
}) {
  const {documents, release, events} = props

  return (
    <StudioCard xstyle={layout.flexnone}>
      <StudioCard borderTop style={{opacity: 0.6}} xstyle={layout.marginInline8} />

      <HStack padding={3}>
        <HStack gap={1} xstyle={layout.flexBasis0FlexGrow1}>
          <ReleaseStatusItems events={events} release={release} />
        </HStack>

        <HStack gap={1} data-testid="release-dashboard-footer-actions" xstyle={layout.flexLayout}>
          <ReleaseActionButton release={release} documents={documents} />
          <ReleaseMenuButton
            release={release}
            documentsCount={documents.length}
            documents={documents}
            ignoreCTA
          />
        </HStack>
      </HStack>
    </StudioCard>
  )
}
