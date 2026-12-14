import {css} from '#styled-system/css'

export const referenceLinkCard = css({
  // this is a hack to avoid layout jumps while previews are loading
  // there's probably better ways of solving this
  'minHeight': '33px',
  'position': 'relative',

  // TextWithTone uses its own logic to set color (`&:where(:not([data-muted]))[data-tone]`), and we
  // therefore need to override this logic in order to set the correct color in different states
  '&&[data-selected] [data-ui="TextWithTone"]': {color: 'inherit'},
  '&&[data-pressed] [data-ui="TextWithTone"]': {color: 'inherit'},
  '&&:active [data-ui="TextWithTone"]': {color: 'inherit'},
})
