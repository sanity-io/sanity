import {css} from '#styled-system/css'

// Title and Description use the dialog gap. The gutter is off for these rows
// (see SuppressFormRowGutter), so the stack only has to match that gap. A field
// header already pads its label by --sui-space-2, so that pad counts as part of it.
export const metadataFormAlign = css({
  'marginBlockStart': 'calc(var(--sui-space-2) * -1)',
  '& > [data-ui="VStack"]': {
    gap: 'calc(var(--sui-space-5) - var(--sui-space-2))',
  },
})
