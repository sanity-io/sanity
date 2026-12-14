import {Badge} from '@astryxdesign/core/Badge'
import {Card} from '@astryxdesign/core/Card'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {useFormValue} from 'sanity'

import {platformConfig, type Platform} from '../schemaTypes/documents/socialPost'

export function CharacterCount(props: any) {
  const doc = useFormValue([]) as any
  const parentPath = props.path.slice(0, -1)
  const parentValue = useFormValue(parentPath) as {platform?: Platform}

  // Now we can do conditional logic
  if (!doc.platforms || doc.platforms.length === 0) {
    return null
  }

  const platformFilter = parentValue?.platform
  const platformsToDisplay = platformFilter
    ? doc.platforms.filter((p: Platform) => p === platformFilter)
    : doc.platforms

  if (platformsToDisplay.length === 0) {
    return null
  }

  return (
    <Card padding={3} elevation="low">
      <VStack gap={3}>
        <HStack gap={3} align="center" wrap="wrap">
          {platformsToDisplay.map((platform: Platform) => {
            const platformSetting = Array.isArray(doc.platformOverrides)
              ? doc.platformOverrides.find((setting: any) => setting.platform === platform)
              : undefined
            const text = platformSetting?.body ?? doc.body ?? ''
            const limit = platformConfig[platform].limit
            const label = platformConfig[platform].label
            const isOverLimit = text.length > limit

            return (
              <HStack key={platform} gap={2} align="center">
                <Text type="label" weight="medium" as="div">
                  {label}
                </Text>
                <Badge
                  variant={isOverLimit ? 'error' : 'neutral'}
                  label={`${text.length}/${limit}`}
                />
                {platformSetting?.body && <Badge variant="info" label="Overridden" />}
              </HStack>
            )
          })}
        </HStack>
      </VStack>
    </Card>
  )
}
