import {type SchemaType} from '@sanity/types'
import {useMemo} from 'react'

import {Card, Text} from '../../../../../../../kit'
import {useTranslation} from '../../../../../../i18n/hooks/useTranslation'
import {documentTypesTruncated} from '../../utils/documentTypesTruncated'

interface TypePillsProps {
  availableCharacters?: number
  types: SchemaType[]
}

export function DocumentTypesPill({availableCharacters, types}: TypePillsProps) {
  const {t} = useTranslation()
  const title = useMemo(
    () => documentTypesTruncated({availableCharacters, types, t}),
    [availableCharacters, types, t],
  )

  return (
    <Card border padding={2} radius={2} tone="default">
      <Text muted size={1} as="div" trim={true}>
        {title}
      </Text>
    </Card>
  )
}
