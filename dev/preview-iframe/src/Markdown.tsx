import {Card} from '@astryxdesign/core/Card'
import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {stegaClean} from '@sanity/client/stega'
import {createDataAttribute} from '@sanity/visual-editing-csm'

import {useQuery} from './loader'

export function Markdown(): React.JSX.Element {
  const {data, loading, error} = useQuery<
    {
      _id: string
      _type: string
      title: string | null
      markdown: string | null
    }[]
  >(/* groq */ `*[_type == "markdownTest"][0..10]{_id,_type,title,markdown}`)

  if (error) {
    throw error
  }

  if (loading) {
    return <p>Loading...</p>
  }

  return (
    <VStack paddingInline={5}>
      {data?.map((item) => {
        const dataAttribute = createDataAttribute({id: item._id, type: item._type})
        return (
          <Card key={item._id} padding={5}>
            <VStack gap={5}>
              <Text weight="bold" as="div">
                {item.title}
              </Text>
              <div data-sanity={dataAttribute('markdown')} style={{overflowX: 'auto'}}>
                <CodeBlock code={stegaClean(item.markdown) ?? ''} language="markdown" />
              </div>
            </VStack>
          </Card>
        )
      })}
    </VStack>
  )
}
