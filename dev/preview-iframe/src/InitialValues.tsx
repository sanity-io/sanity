import {Card} from '@astryxdesign/core/Card'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {useQuery} from './loader'

export function InitialValues(): React.JSX.Element {
  const {data, loading, error} = useQuery<
    {
      _id: string
      _type: string
      title: string | null
      author: {
        name: string | null
      } | null
    }[]
  >(/* groq */ `*[_type == "book" && defined(title)] | order(_updatedAt desc) [0..9]{
      _id, 
      _type, 
      title, 
      "author": author->{name}
    }`)

  if (error) {
    throw error
  }

  if (loading) {
    return <p>Loading...</p>
  }

  if (!data?.length) {
    return <p>No books found</p>
  }

  return (
    <VStack padding={5} gap={5}>
      <Heading level={3}>Books: Add an author</Heading>
      {data.map((item, i) => (
        <Card key={item._id} padding={5} elevation="med">
          <HStack align="start" justify="between" gap={3}>
            <VStack gap={2}>
              <Heading level={3}>{item.title}</Heading>
              <Text type="supporting" as="div">
                {item.author?.name || 'No Author'}
              </Text>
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
