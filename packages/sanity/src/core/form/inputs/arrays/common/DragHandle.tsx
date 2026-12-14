import {DragHandleIcon} from '@sanity/icons/DragHandle'
import {use} from 'react'
import {SortableItemHandleContext} from 'sanity/_singletons'

import {Button, type ButtonProps} from '../../../../../ui-components/button/Button'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {dragHandle} from './DragHandle.css'

interface DragHandleProps {
  $grid?: boolean
  size?: ButtonProps['size']
  mode?: ButtonProps['mode']
  paddingY?: ButtonProps['paddingY']
  readOnly: boolean
}

export const DragHandle = function DragHandle(props: DragHandleProps) {
  const handle = use(SortableItemHandleContext)
  const {$grid, mode = 'bleed', readOnly, ...rest} = props
  const {t} = useTranslation()
  const activator = readOnly ? null : handle

  return (
    <Button
      ref={activator?.setActivatorNodeRef}
      icon={DragHandleIcon}
      tooltipProps={{
        content: t('inputs.array.action.drag.tooltip'),
        delay: {open: 1000},
        disabled: !!readOnly,
      }}
      mode={mode}
      className={readOnly ? dragHandle.disabled : $grid ? dragHandle.grid : dragHandle.vertical}
      data-ui="DragHandleButton"
      {...rest}
      {...activator?.attributes}
      {...activator?.listeners}
      disabled={readOnly}
    />
  )
}
