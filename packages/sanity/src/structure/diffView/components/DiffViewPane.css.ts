import {css} from '#styled-system/css'

/**
 * A side of the comparison view is for reading. The form is read-only, which disables its
 * controls but still draws them; here they go, so a side shows content only. Text stays
 * selectable, references still open in a new tab, and collapsed items still open to be read.
 */
export const readOnlyPane = css({
  // Disabled controls: array Add item and drag handles, item and field menus, the text toolbar
  '& button[data-disabled="true"]': {
    display: 'none',
  },
  // Portable Text's full-screen editor is still enabled when read-only
  '& [data-testid="fullscreen-button-expand"]': {
    display: 'none',
  },
  // The text area sets resize on its own [data-as] attribute, so this matches it too to win
  '& textarea, & textarea[data-as="textarea"]': {
    resize: 'none',
  },
  // The field marks say which fields differ; the change bar beside a field would open a history
  // this view does not have
  '& [data-testid="change-bar"]': {
    display: 'none',
  },
  // What differs from the Reference: added text in green and removed text in red, whoever made
  // the change and whatever release it is in. User colours leave out green and red, so these
  // never read as a person. Light and dark tints are Sanity's green and red 100/700 and 900/200.
  // `light-dark()` follows the `color-scheme` of the nearest `KitProvider` or flipped `Card`, which
  // the pane may inherit: a `Card` that keeps the scheme above it renders no `data-scheme`.
  '& ins': {
    backgroundColor: 'light-dark({colors.palette.green.100}, {colors.palette.green.900})',
    color: 'light-dark({colors.palette.green.700}, {colors.palette.green.200})',
  },
  '& del': {
    backgroundColor: 'light-dark({colors.palette.red.100}, {colors.palette.red.900})',
    color: 'light-dark({colors.palette.red.700}, {colors.palette.red.200})',
  },
  // The inputs draw removed text at half opacity, which halves its contrast, worst in dark mode.
  // Here the red and the strikethrough already mark it, so it keeps full contrast. Tripled to win
  // over the inputs' own two-class rule.
  '&&& del': {
    opacity: 1,
  },
})

export const diffViewPaneLayout = css({
  '&&': {
    position: 'relative',
    gridArea: 'var(--grid-area)',
  },
})

export const diffViewContainer = css({
  '&&': {
    width: 'auto',
  },
})
