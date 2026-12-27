import {useTheme_v2 as useThemeV2} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, type CSSProperties} from 'react'

import {mixToContrast} from '../../utils/contrast'
import {VariantSetEntry} from './VariantSetEntry'
import {headerCheckboxRestBorderVar, variantSetHeader} from './VariantSetHeader.css'

/**
 * A set's header row. Its checkbox sits in the same column as the rows' checkboxes, and its icon in
 * the trailing column with the rows' marks. The header is also the group's collapse toggle.
 */
export function VariantSetHeader(props: ComponentProps<typeof VariantSetEntry>) {
  const {className, style, ...rest} = props
  const {color} = useThemeV2()

  return (
    <VariantSetEntry
      {...rest}
      className={clsx(variantSetHeader, className)}
      style={
        {
          [headerCheckboxRestBorderVar]: mixToContrast(color.fg, color.muted.bg, 3),
          ...style,
        } as CSSProperties
      }
    />
  )
}
