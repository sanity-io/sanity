import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {type SchemaType} from '@sanity/types'
import {memo, useCallback} from 'react'

import {spacePx} from '../../../../../../../../../ui-components/_shared/space'
import {Button} from '../../../../../../../../../ui-components/button/Button'
import {useSearchState} from '../../../../contexts/search/useSearchState'

interface DocumentTypeFilterItemProps {
  /** A `@sanity/ui` 4 spacing index. */
  paddingBottom?: number
  selected: boolean
  type: SchemaType
}

export const DocumentTypeFilterItem = memo(function TypeFilterItem({
  selected,
  type,
  paddingBottom,
}: DocumentTypeFilterItemProps) {
  const {dispatch} = useSearchState()

  const handleTypeAdd = useCallback(() => {
    dispatch({type: 'TERMS_TYPE_ADD', schemaType: type})
  }, [dispatch, type])

  const handleTypeRemove = useCallback(() => {
    dispatch({type: 'TERMS_TYPE_REMOVE', schemaType: type})
  }, [dispatch, type])

  const handleClick = useCallback(() => {
    if (selected) {
      handleTypeRemove()
    } else {
      handleTypeAdd()
    }
  }, [handleTypeAdd, handleTypeRemove, selected])

  return (
    <div style={{paddingBottom: paddingBottom !== undefined ? spacePx(paddingBottom) : undefined}}>
      <Button
        key={type.title ?? type.name}
        iconRight={selected && CheckmarkIcon}
        justify="flex-start"
        mode="bleed"
        onClick={handleClick}
        width="fill"
        size="large"
        tabIndex={-1}
        text={type.title ?? type.name}
        tone={selected ? 'primary' : 'default'}
      />
    </div>
  )
})
