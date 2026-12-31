import {Card, Text} from '@sanity/ui'
import {type PreviewProps} from 'sanity'

export function CalloutPreview(props: PreviewProps) {
  return (
    <Card padding={2} radius={2} tone="caution">
      <Text size={1}>{typeof props.title === 'string' ? props.title : 'Callout'}</Text>
    </Card>
  )
}
