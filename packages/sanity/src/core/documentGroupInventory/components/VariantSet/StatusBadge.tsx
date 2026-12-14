import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

// Astryx's `Badge` is 14px wider than this, for the same label: two badges would no longer fit
// beside a row's text where the row's layout has always kept them, so the compact pill is drawn
// here from the theme's badge tokens.
const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    gap: primitives['--sanity-space-2'],
    paddingBlock: 2,
    paddingInline: primitives['--sanity-space-2'],
    borderRadius: primitives['--sanity-radius-2'],
    fontSize: primitives['--sanity-font-text-0-font-size'],
    fontWeight: 500,
    lineHeight: primitives['--sanity-font-text-0-line-height'],
    wordBreak: 'keep-all',
    whiteSpace: 'nowrap',
  },
  primary: {
    backgroundColor: semantic['--sanity-color-badge-primary-bg'],
    color: semantic['--sanity-color-badge-primary-fg'],
  },
  positive: {
    backgroundColor: semantic['--sanity-color-badge-positive-bg'],
    color: semantic['--sanity-color-badge-positive-fg'],
  },
  suggest: {
    backgroundColor: semantic['--sanity-color-badge-suggest-bg'],
    color: semantic['--sanity-color-badge-suggest-fg'],
  },
})

/** A status badge in a row: Editing, or what the row is served as. */
export function StatusBadge(
  props: {tone: 'primary' | 'positive' | 'suggest'} & ComponentProps<'span'>,
) {
  const {tone, children, ...rest} = props

  return (
    <span {...rest} {...stylex.props(styles.root, styles[tone])}>
      {children}
    </span>
  )
}
