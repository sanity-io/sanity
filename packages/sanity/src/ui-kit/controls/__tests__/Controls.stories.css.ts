import {css} from '#styled-system/css'

/** The column of a story on its surface: the surface itself comes from `KitProvider` and `Card` */
export const scheme = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: '{spacing.5}',
  minWidth: 0,
})

export const section = css({display: 'flex', flexDirection: 'column', gap: '{spacing.3}'})

export const heading = css({
  color: '{colors.surface.default.muted-fg}',
  fontSize: '{fontSizes.text.1}',
  fontWeight: '{fontWeights.text.semibold}',
  margin: 0,
})

export const row = css({
  alignItems: 'center',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '{spacing.3}',
})

export const rowLabel = css({
  color: '{colors.surface.default.muted-fg}',
  flexShrink: 0,
  fontSize: '{fontSizes.text.0}',
  width: '88px',
})

export const field = css({maxWidth: '320px', width: '100%'})
