import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseDocument} from '@sanity/client'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {Menu} from '../../../../../../ui-components/menu/Menu'
import {MenuItem} from '../../../../../../ui-components/menuItem/MenuItem'
import {StudioCard} from '../../../../../astryx'
import {
  activeASAPRelease,
  activeScheduledRelease,
  activeUndecidedRelease,
  scheduledRelease,
} from '../../../../__fixtures__/release.fixture'
import {VersionContextMenuItem} from '../VersionContextMenuItem'

const untitledRelease: ReleaseDocument = {
  ...activeASAPRelease,
  metadata: {...activeASAPRelease.metadata, title: ''},
}

const scheduledWithoutDate: ReleaseDocument = {
  ...activeScheduledRelease,
  metadata: {...activeScheduledRelease.metadata, intendedPublishAt: undefined},
}

const ROWS: {label: string; release: ReleaseDocument}[] = [
  {label: 'asap', release: activeASAPRelease},
  {label: 'undecided', release: activeUndecidedRelease},
  {label: 'scheduled (active, dated)', release: activeScheduledRelease},
  {label: 'scheduled (locked)', release: scheduledRelease},
  {label: 'scheduled without a date', release: scheduledWithoutDate},
  {label: 'untitled fallback', release: untitledRelease},
]

/**
 * Chromatic sentinel for the copy-to-release menu row: the release avatar
 * beside a two-line title / timing column, with the lock icon on a release
 * that is already scheduled. Fixture dates sit far enough in the past that
 * the relative formatter always falls back to a plain locale date. Grid
 * harness for the co-located Storybook CSF file.
 */
export function VersionContextMenuItemStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 320}}>
        <VStack gap={5}>
          {ROWS.map(({label, release}) => (
            <VStack gap={2} key={label}>
              <Text type="supporting" weight="medium" color="secondary">
                {label}
              </Text>
              <StudioCard padding={1} radius={2} shadow={2}>
                <Menu>
                  <MenuItem
                    as="a"
                    renderMenuItem={() => <VersionContextMenuItem release={release} />}
                  />
                </Menu>
              </StudioCard>
            </VStack>
          ))}
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
