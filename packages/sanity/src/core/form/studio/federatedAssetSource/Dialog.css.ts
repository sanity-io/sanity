import {css} from '#styled-system/css'

/**
 * The dialogs that host an asset source app (folder nav, grid, detail sidebar): they fill the
 * studio surface, with `1.5rem` of margin around them. The body is positioned, so the app is laid
 * out with `position: absolute; inset: 0`. These rules repeat the class to win over the dialog's
 * size, which `@sanity/ui` 5 sets with an unlayered rule.
 */
export const appDialog = css({
  '&&&&': {
    height: 'calc(100dvh - 3rem)',
    maxHeight: 'calc(100dvh - 3rem)',
  },
})

/**
 * Full-surface variant for the federated view dialogs: the view mounts the whole Media Library
 * app, so the dialog fills the studio surface instead of stopping at the `width` prop's container
 * scale (which caps at 1920px and reads as a centered box on wider displays). The explicit
 * max-width keeps it sane on ultrawide monitors.
 */
export const fullSurfaceAppDialog = css({
  '&&&&': {
    width: 'calc(100dvw - 3rem)',
    maxWidth: '2560px',
  },
})

export const appDialogBody = css({
  position: 'relative',
  height: '100%',
})
