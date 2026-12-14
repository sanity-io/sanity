import {css} from '#styled-system/css'

/**
 * TextWithTone uses its own logic to set colour, and we therefore need to override it to take
 * the colour of the selected, pressed and active states.
 */
export const previewCard = css({
  '&[data-selected], &[data-pressed], &:active': {
    '& [data-ui="TextWithTone"]': {
      color: 'inherit',
    },
  },
})

/**
 * A non-interactive preview card that is selected or pressed paints that state like v4's `Card`
 * did. It borrows `SelectableCard`'s state colours, which never hover in those states, and keeps
 * the default cursor because the surface itself isn't a control.
 */
export const staticPreviewCardState = css({
  // `SelectableCard`'s width rule would replace a `width` prop (ui5's `--sui-width`) with `auto`
  '&&&&': {cursor: 'default', width: 'var(--sui-width, auto)'},
})

/** Avoids layout jumps while previews are loading. */
export const referenceInputPreviewCard = css({
  minHeight: '36px',
})
