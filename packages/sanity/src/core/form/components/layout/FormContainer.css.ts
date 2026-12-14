import {css} from '#styled-system/css'

import {formGutterCustomProperties} from './formGutter.css'

export const formContainer = css(formGutterCustomProperties, {
  boxSizing: 'border-box',
  marginInline: 'auto',
  paddingInline: '{spacing.4}',
  paddingBlockStart: '{spacing.5}',
  paddingBlockEnd: '{spacing.9}',
  maxWidth: 'calc({sizes.container.1} + (var(--formGutterSize) * 2) + (var(--formGutterGap) * 2))',
})
