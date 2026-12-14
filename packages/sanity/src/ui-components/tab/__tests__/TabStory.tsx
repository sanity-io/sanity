import {TabList} from '@astryxdesign/core/TabList'
import {VStack} from '@astryxdesign/core/VStack'
import {CogIcon} from '@sanity/icons/Cog'
import {PublishIcon} from '@sanity/icons/Publish'
import {useState} from 'react'

import {Caption} from '../../__tests__/storyLayout'
import {type StateTone} from '../../_shared/tones'
import {Tab} from '../Tab'

const TONES: StateTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

function Strip(props: {initial: string; children: React.ReactNode}) {
  const [value, setValue] = useState(props.initial)

  return (
    <TabList onChange={setValue} role="tablist" value={value}>
      {props.children}
    </TabList>
  )
}

/**
 * Icon / iconRight variants of the studio Tab wrapper, in an Astryx `TabList` whose `value` is
 * the selected tab. Padding and font size are fixed, and `iconRight` is a studio-only extension —
 * both are easy to regress.
 */
export function TabStory() {
  return (
    <VStack padding={5} gap={8}>
      <VStack gap={2}>
        <Caption weight="medium">tabs (first selected)</Caption>
        <Strip initial="tab-default">
          {TONES.map((tone) => (
            <Tab key={tone} aria-controls="tab-panel" id={`tab-${tone}`} label={tone} tone={tone} />
          ))}
        </Strip>
      </VStack>
      <VStack gap={2}>
        <Caption weight="medium">with icon</Caption>
        <Strip initial="tab-icon-primary">
          {TONES.map((tone) => (
            <Tab
              key={tone}
              aria-controls="tab-panel"
              icon={PublishIcon}
              id={`tab-icon-${tone}`}
              label={tone}
              tone={tone}
            />
          ))}
        </Strip>
      </VStack>
      <VStack gap={2}>
        <Caption weight="medium">iconRight (studio extension)</Caption>
        <Strip initial="tab-icon-right">
          <Tab
            aria-controls="tab-panel"
            iconRight={<CogIcon />}
            id="tab-icon-right"
            label="Settings"
          />
          <Tab aria-controls="tab-panel" id="tab-icon-right-idle" label="Content" />
        </Strip>
      </VStack>
    </VStack>
  )
}
