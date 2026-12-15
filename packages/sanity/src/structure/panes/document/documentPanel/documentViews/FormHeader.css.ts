import {css} from '#styled-system/css'

/**
 * Use CSS container queries to conditionally render headings at different sizes.
 * We hide this entire container (including the document type) if container queries
 * not supported in the current browser.
 *
 * The heading steps through the theme's heading sizes 4, 3 and 2 as the container narrows. The
 * `--kit-font-*` properties are what the kit's own size classes set, so the trimmed heading's
 * margins follow the size.
 */
export const titleContainer = css({
  '@supports not (container-type: inline-size)': {
    '&&': {display: 'none'},
  },
  'containerType': 'inline-size',
  '& [data-heading]': {
    'fontSize': '{fontSizes.heading.4}',
    'lineHeight': '{lineHeights.heading.4}',
    '--kit-font-size': '{fontSizes.heading.4}',
    '--kit-font-line-height': '{lineHeights.heading.4}',
    '--kit-font-ascender': '{sizes.font.heading.4.ascender}',
    '--kit-font-descender': '{sizes.font.heading.4.descender}',
    'overflowWrap': 'break-word',
    'textWrap': 'pretty',
  },
  '@container (max-width: 560px)': {
    '& [data-heading]': {
      'fontSize': '{fontSizes.heading.3}',
      'lineHeight': '{lineHeights.heading.3}',
      '--kit-font-size': '{fontSizes.heading.3}',
      '--kit-font-line-height': '{lineHeights.heading.3}',
      '--kit-font-ascender': '{sizes.font.heading.3.ascender}',
      '--kit-font-descender': '{sizes.font.heading.3.descender}',
    },
  },
  '@container (max-width: 420px)': {
    '& [data-heading]': {
      'fontSize': '{fontSizes.heading.2}',
      'lineHeight': '{lineHeights.heading.2}',
      '--kit-font-size': '{fontSizes.heading.2}',
      '--kit-font-line-height': '{lineHeights.heading.2}',
      '--kit-font-ascender': '{sizes.font.heading.2.ascender}',
      '--kit-font-descender': '{sizes.font.heading.2.descender}',
    },
  },
})
