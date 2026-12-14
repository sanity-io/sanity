import {type ComponentProps, type ElementType} from 'react'
import {PressArea} from '@sanity/ui'

import * as styles from './selectableRow.module.css'

type SelectableRowProps = Omit<ComponentProps<'button'>, 'ref'> & {
  /** The element or link component to render, `button` by default; its own props pass through */
  as?: ElementType
  pressed?: boolean
  selected?: boolean
  [prop: string]: unknown
}

/** A full width row that is a button or a link, drawn in the studio's selectable colours */
export function SelectableRow(props: SelectableRowProps) {
  const {as, className, pressed, selected, ...rest} = props
  return (
    <PressArea
      {...rest}
      as={(as ?? 'button') as 'button'}
      className={className ? `${styles.row} ${className}` : styles.row}
      // A component `as` is a link component (an intent or state link)
      data-as={as === undefined ? 'button' : typeof as === 'string' ? as : 'a'}
      data-pressed={pressed ? '' : undefined}
      data-selected={selected ? '' : undefined}
    />
  )
}
