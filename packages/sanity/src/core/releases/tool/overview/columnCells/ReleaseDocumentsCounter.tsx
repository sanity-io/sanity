import {Text} from '@astryxdesign/core/Text'

type Props = {
  documentCount: number | undefined
}

export const ReleaseDocumentsCounter = ({documentCount}: Props) => (
  <Text as="div" hasCapsize type="supporting" color="secondary">
    {documentCount || '-'}
  </Text>
)
