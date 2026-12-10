import {css} from '#styled-system/css'

/** The name of a form field, marked by `FieldPathMarker`, opens the field, so it reads as a link */
export const fieldLinks = css({
  '& .json-inspector__key:has(> [data-inspect-field-path]) > span:first-child': {
    'cursor': 'pointer',
    '&:hover': {
      textDecoration: 'underline',
    },
  },
})
