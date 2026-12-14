import {CogIcon} from '@sanity/icons/Cog'
import {PublishIcon} from '@sanity/icons/Publish'
import {Flex, Text, VStack} from '@sanity/ui'

import {TabList} from '../../tabList/TabList'
import {type ButtonTone} from '../../tones/tones'
import {Tab} from '../Tab'

const TONES: ButtonTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

/**
 * Tone / icon / iconRight variants of the studio Tab wrapper. Padding and
 * font size are fixed, and `iconRight` is a studio-only extension.
 */
export function TabStory() {
  return (
    <Flex flexDirection="column" gap={5} padding={4}>
      <VStack gap={2}>
        <Text muted size={1} weight="medium" as="div" trim={true}>
          tones (first selected)
        </Text>
        <TabList gap={2}>
          {TONES.map((tone, index) => (
            <Tab
              key={tone}
              aria-controls="tab-panel"
              id={`tab-${tone}`}
              label={tone}
              selected={index === 0}
              tone={tone}
            />
          ))}
        </TabList>
      </VStack>
      <VStack gap={2}>
        <Text muted size={1} weight="medium" as="div" trim={true}>
          with icon
        </Text>
        <TabList gap={2}>
          {TONES.map((tone) => (
            <Tab
              key={tone}
              aria-controls="tab-panel"
              icon={PublishIcon}
              id={`tab-icon-${tone}`}
              label={tone}
              selected={tone === 'primary'}
              tone={tone}
            />
          ))}
        </TabList>
      </VStack>
      <VStack gap={2}>
        <Text muted size={1} weight="medium" as="div" trim={true}>
          iconRight (studio extension)
        </Text>
        <TabList gap={2}>
          <Tab
            aria-controls="tab-panel"
            iconRight={<CogIcon />}
            id="tab-icon-right"
            label="Settings"
            selected
          />
          <Tab aria-controls="tab-panel" id="tab-icon-right-idle" label="Content" />
        </TabList>
      </VStack>
    </Flex>
  )
}
