import {css} from '#styled-system/css'

/**
 * The avatar's slot: as big as the avatar it holds (19, 25, 33 or 49 pixels, as in
 * `StudioAvatar.css.ts`), so the empty-user icon and the loaded avatar take the same space.
 */
export const avatarRoot = css({
  'display': 'flex',
  'alignItems': 'center',
  'justifyContent': 'center',
  'borderRadius': '50%',
  'minHeight': 'var(--avatar-size)',
  'minWidth': 'var(--avatar-size)',
  '&[data-size="0"]': {'--avatar-size': '19px'},
  '&[data-size="1"]': {'--avatar-size': '25px'},
  '&[data-size="2"]': {'--avatar-size': '33px'},
  '&[data-size="3"]': {'--avatar-size': '49px'},
  '&[data-border]': {
    boxShadow: 'inset 0 0 0 1px var(--card-border-color)',
  },
  '&[data-remove-bg]': {
    '--card-avatar-gray-bg-color': 'transparent',
  },
  '[data-as="button"][data-selected] &': {
    '& [data-ui="Icon"]': {
      '--sui-icon-color-muted': 'light-dark(var(--sui-blue-200), var(--sui-blue-800))',
    },
  },
})
