import {Card} from '@astryxdesign/core/Card'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {useQuery} from './loader'

export function LongList(): React.JSX.Element {
  const {data, loading, error} = useQuery<{
    _id: string
    _type: string
    title: string | null
    objectArrayWithPrefinedStringField: Array<{
      _key: string
      _type: string
      fieldA: string | null
      fieldB: string | null
      fieldC: string | null
    }>
  } | null>(
    /* groq */ `*[_type == "arraysTest" && count(objectArrayWithPrefinedStringField) >= 20][0]{_id, _type, title, objectArrayWithPrefinedStringField[]{_key, _type, fieldA, fieldB, fieldC}}`,
  )

  if (error) {
    throw error
  }

  if (loading) {
    return <p>Loading...</p>
  }

  if (!data) {
    return <p>No data</p>
  }

  return (
    <VStack padding={5} gap={5}>
      <Heading level={3}>{data.title}</Heading>
      {data.objectArrayWithPrefinedStringField.map((item, i) => (
        <Card key={item._key} padding={5} elevation="med">
          <HStack align="start" justify="between" gap={3}>
            <VStack gap={2}>
              <Text as="div">{item.fieldA || 'N/A'}</Text>
              <Text as="div">{item.fieldB || 'N/A'}</Text>
              <Text as="div">{item.fieldC || 'N/A'}</Text>
            </VStack>
            <Text type="supporting" as="div">
              {i + 1}
            </Text>
          </HStack>
        </Card>
      ))}
    </VStack>
  )
}
