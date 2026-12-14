import {type PopoverProps} from '../../../../../ui-components/popover/Popover'

export const POPOVER_FALLBACK_PLACEMENTS: NonNullable<PopoverProps['fallbackPlacements']> = [
  'left',
  'bottom',
]

/** Widths of a custom action's dialog, as the first three container sizes of the theme. */
export const DIALOG_WIDTH_TO_UI_WIDTH: {[key: string]: number | 'auto'} = {
  small: 320,
  medium: 640,
  large: 960,
  full: 'auto',
}

export const DEFAULT_DIALOG_WIDTH = DIALOG_WIDTH_TO_UI_WIDTH.medium
