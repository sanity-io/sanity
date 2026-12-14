import {AddIcon} from '@sanity/icons/Add'
import {PublishIcon} from '@sanity/icons/Publish'
import {TrashIcon} from '@sanity/icons/Trash'

import {Caption, Surface} from '../../__tests__/storyLayout'
import {type StateTone} from '../../_shared/tones'
import {Menu} from '../../menu/Menu'
import {MenuDivider} from '../../menu/MenuDivider'
import {MenuItem} from '../MenuItem'

const TONES: StateTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

/**
 * Tone, badge, hotkeys, selected, disabled and subtitle variants of the
 * studio MenuItem. Layout here cascades through every document/array/navbar menu.
 */
export function MenuItemStory() {
  return (
    <Surface padding={4}>
      <Surface padding={1} shadow style={{maxWidth: 320}}>
        <Menu>
          {TONES.map((tone) => (
            <MenuItem key={tone} icon={PublishIcon} text={tone} tone={tone} />
          ))}
          <MenuDivider />
          <MenuItem badgeText="New" icon={AddIcon} text="With badge" />
          <MenuItem hotkeys={['Ctrl', 'S']} icon={PublishIcon} text="With hotkeys" />
          <MenuItem icon={PublishIcon} selected text="Selected" />
          <MenuItem disabled icon={TrashIcon} text="Disabled" tone="critical" />
          <MenuItem __unstable_subtitle="Production" text="With subtitle" />
        </Menu>
      </Surface>
      <div style={{marginTop: 16}}>
        <Caption>tones, badge, hotkeys, selected, disabled, subtitle</Caption>
      </div>
    </Surface>
  )
}
