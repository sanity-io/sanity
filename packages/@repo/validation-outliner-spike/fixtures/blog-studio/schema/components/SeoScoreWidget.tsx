import {SearchIcon} from '@sanity/icons/Search'
import {Card, Stack, Text} from '@sanity/ui'
import {type ComponentType} from 'react'
import {type ObjectInputProps} from 'sanity'

export const SeoScoreWidget: ComponentType<ObjectInputProps> = function SeoScoreWidget(props) {
  return (
    <Card padding={3} radius={2} border>
      <Stack gap={3}>
        <Text size={1} weight="semibold">
          <SearchIcon /> Search Metadata Preview
        </Text>
        {props.renderDefault(props)}
      </Stack>
    </Card>
  )
}
