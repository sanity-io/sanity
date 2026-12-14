import {VStack} from '@astryxdesign/core/VStack'
import {type RefObject} from 'react'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Caption} from '../../../../ui-components/__tests__/storyLayout'
import {Menu} from '../../../../ui-components/menu/Menu'
import {StudioCard} from '../../../astryx'
import {
  activeASAPRelease,
  activeUndecidedRelease,
} from '../../../releases/__fixtures__/release.fixture'
import {LATEST, PUBLISHED} from '../../../releases/util/const'
import {getRangePosition, ReleasesMenuItem, type LayerRange} from '../releases/ReleasesMenuItem'
import {ReleaseTypeMenuSection} from '../releases/ReleaseTypeMenuSection'
import {type ScrollElement} from '../releases/useScrollIndicatorVisibility'

// Layer stack mirrors ReleasesList: published (0) → drafts (1) → asap (2) →
// undecided (3). No scheduled release, so no relative publish dates.
const OFFSETS: LayerRange['offsets'] = {asap: 2, scheduled: 3, undecided: 3}

/** Default drafts perspective: the range ends at drafts, release labels sit outside it. */
const RANGE_TO_DRAFTS: LayerRange = {lastIndex: 1, offsets: OFFSETS}

/** Range spanning down to the undecided release: drafts and asap sit within it. */
const RANGE_TO_UNDECIDED: LayerRange = {lastIndex: 3, offsets: OFFSETS}

const SCROLL_REF: RefObject<ScrollElement> = {current: null}

function ReleasesMenu({range}: {range: LayerRange}) {
  return (
    <StudioCard radius={3} shadow={2}>
      <Menu>
        <StudioCard borderBottom padding={1}>
          <VStack gap={1}>
            <ReleasesMenuItem rangePosition={getRangePosition(range, 0)} release={PUBLISHED} />
            <ReleasesMenuItem rangePosition={getRangePosition(range, 1)} release={LATEST} />
          </VStack>
        </StudioCard>
        <ReleaseTypeMenuSection
          currentGlobalBundleMenuItemRef={SCROLL_REF}
          range={range}
          releases={[activeASAPRelease]}
          releaseType="asap"
        />
        <ReleaseTypeMenuSection
          currentGlobalBundleMenuItemRef={SCROLL_REF}
          range={range}
          releases={[activeUndecidedRelease]}
          releaseType="undecided"
        />
      </Menu>
    </StudioCard>
  )
}

/**
 * Chromatic sentinel for the perspective-menu layer line, rendered through
 * the production ReleasesMenuItem / ReleaseTypeMenuSection so the
 * calibrated indicator offsets line up with the real ui5 IconWrapperBox and
 * label paddings. Covers first / within / last items, the default (pressed)
 * drafts item, and release-type labels inside and outside the range. Menus
 * stay closed; no scheduled release, so no relative dates.
 */
export function PerspectiveLayerIndicatorStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 320}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Caption weight="medium">drafts perspective (labels outside range)</Caption>
            <ReleasesMenu range={RANGE_TO_DRAFTS} />
          </VStack>
          <VStack gap={2}>
            <Caption weight="medium">range down to undecided (first / within / last)</Caption>
            <ReleasesMenu range={RANGE_TO_UNDECIDED} />
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
