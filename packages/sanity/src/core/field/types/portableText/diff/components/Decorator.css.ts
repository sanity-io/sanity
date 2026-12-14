import {css} from '#styled-system/css'

export const decorator = css({
  display: 'inline',
})

export const decorations = {
  'strong': css({fontWeight: 'bold'}),
  'em': css({fontStyle: 'italic'}),
  'underline': css({textDecoration: 'underline'}),
  'overline': css({textDecoration: 'overline'}),
  'strike-through': css({textDecoration: 'line-through'}),
  'code': css({
    fontFamily: '{fonts.mono}',
    background: '{colors.surface.default.muted-bg}',
  }),
}
