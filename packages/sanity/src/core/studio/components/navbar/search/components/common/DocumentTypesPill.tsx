import {Text} from '@astryxdesign/core/Text'
import {type SchemaType} from '@sanity/types'
import {useMemo} from 'react'

import {StudioCard} from '../../../../../../astryx'
import {mutedStyles} from '../../../../../../form/inputs/arrays/common/typography'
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
    <StudioCard border padding={2} radius={2}>
      <Text as="div" display="block" hasCapsize type="supporting" xstyle={mutedStyles.text}>
        {title}
      </Text>
    </StudioCard>
  )
}
