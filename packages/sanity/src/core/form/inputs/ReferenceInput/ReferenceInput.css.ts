import {css} from '#styled-system/css'

// this is a hack to avoid layout jumps while previews are loading
// there's probably better ways of solving this
// `&&`: the kit Card (Box) sets its own `min-height`
export const optionPreviewCard = css({
  '&&': {minHeight: '36px'},
})
