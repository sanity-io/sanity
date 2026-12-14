import {css} from '#styled-system/css'

/**
 * The wrapper `KitProvider` renders. `display: contents` takes it out of the layout, while the
 * variables, `color-scheme` and the text styles it sets still inherit into everything below.
 */
export const root = css({
  'display': 'contents',
  'fontFamily': '{fonts.sans}',
  'color': 'var(--card-fg-color)',
  // The guards Base UI renders beside the trigger of a non-modal popup lead nowhere for a popup
  // without a Base UI trigger (see `layer/Portal.css.ts`), where Tab would stop on them
  '& [data-base-ui-focus-guard][data-type=outside]': {display: 'none'},
})
