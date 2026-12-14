import {Card} from '@astryxdesign/core/Card'
import {Spinner} from '@astryxdesign/core/Spinner'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {useQuery} from './loader'

export function FieldGroups(): React.JSX.Element {
  const {data, loading, error} = useQuery<
    {
      _id: string
      field1: string | null
      field2: string | null
      nested: {
        field3: string | null
        field4: string | null
        field5: string | null
        nested: {
          field6: string | null
          field7: string | null
          field8: string | null
        } | null
      } | null
      objectArray:
        | [
            {
              _key: string
              stringAlpha: string | null
              stringBeta: string | null
            },
          ]
        | null
    }[]
  >(
    /* groq */ `*[_type == "fieldGroupsWithFieldsetsHidden"][0..10]{_id,field1,field2,nested{field3,field4,field5,nested{field6,field7,field8}},objectArray}`,
  )

  if (error) {
    throw error
  }

  if (loading) {
    return (
      <VStack align="center" justify="center" height="100%" width="100%">
        <Spinner />
      </VStack>
    )
  }

  return (
    <VStack paddingInline={5}>
      {data?.map((item) => {
        return (
          <Card key={item._id} padding={5}>
            <VStack gap={5}>
              <Text weight="bold" as="div">
                {item.field1 || 'N/A'}
              </Text>
              <Text weight="bold" as="div">
                {item.field2 || 'N/A'}
              </Text>
              {item.nested && (
                <VStack gap={5} paddingInlineStart={2}>
                  <Text as="div">{item.nested.field3 || 'N/A'}</Text>
                  <Text as="div">{item.nested.field4 || 'N/A'}</Text>
                  <Text as="div">{item.nested.field5 || 'N/A'}</Text>
                  {item.nested.nested && (
                    <VStack gap={5} paddingInlineStart={2}>
                      <Text as="div">{item.nested.nested.field6 || 'N/A'}</Text>
                      <Text as="div">{item.nested.nested.field7 || 'N/A'}</Text>
                      <Text as="div">{item.nested.nested.field8 || 'N/A'}</Text>
                    </VStack>
                  )}
                </VStack>
              )}
              <VStack gap={5} paddingInlineStart={2}>
                {item.objectArray?.map((object) => (
                  <VStack key={object._key} gap={5} paddingInlineStart={2}>
                    <Text as="div">{object.stringAlpha || 'N/A'}</Text>
                    <Text as="div">{object.stringBeta || 'N/A'}</Text>
                  </VStack>
                ))}
              </VStack>
            </VStack>
          </Card>
        )
      })}
    </VStack>
  )
}
