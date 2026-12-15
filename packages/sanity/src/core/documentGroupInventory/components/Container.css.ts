import {css} from '#styled-system/css'

/**
 * A flex column that fills its host and lets `Body` scroll. The host must be a flex column with
 * a bounded block size (a height, or a max-height). Its name is what the inventory's container
 * queries (`VariantSet.css.ts`) look up.
 */
export const container = css({
  containerName: 'sanity-document-group-inventory',
  containerType: 'inline-size',
  display: 'flex',
  flex: '1 1 auto',
  flexDirection: 'column',
  minBlockSize: 0,
})
