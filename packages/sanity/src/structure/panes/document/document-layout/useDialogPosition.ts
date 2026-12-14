import {type DialogPosition, useMediaIndex} from '../../../../kit'

/**
 * Dialogs use `position: fixed` on narrower screens (the first two media breakpoints) and
 * `position: absolute` (within panes) on wide screens. The kit's dialog provider takes one
 * position, not a responsive array, so this resolves it for the current width.
 */
export function useDialogPosition(): DialogPosition {
  return useMediaIndex() >= 2 ? 'absolute' : 'fixed'
}
