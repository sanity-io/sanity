import {TextInput} from '@astryxdesign/core/TextInput'
import {SearchIcon} from '@sanity/icons/Search'
import {useCallback, useState} from 'react'
import {useTranslation} from 'sanity/i18n'

import {structureLocaleNamespace} from '../../../i18n'

interface SearchProps {
  onChange: (q: string) => void
  query: string
}

export function Search(props: SearchProps) {
  const {onChange, query} = props
  const [value, setValue] = useState(query || '')

  const handleChange = useCallback(
    (nextQuery: string) => {
      setValue(nextQuery)
      onChange(nextQuery)
    },
    [onChange],
  )
  const {t} = useTranslation(structureLocaleNamespace)
  const placeholder = t('document-inspector.search.placeholder')

  return (
    <TextInput
      isLabelHidden
      label={placeholder}
      onChange={handleChange}
      placeholder={placeholder}
      startIcon={SearchIcon}
      value={value}
    />
  )
}
