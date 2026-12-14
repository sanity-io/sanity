import {css} from '#styled-system/css'

/** What a call site writes to take the colour of a `TextWithTone` back: one `&&`, as the skill says */
export const inheritToneColor = css({
  '&& [data-ui="TextWithTone"]': {color: 'inherit'},
})
