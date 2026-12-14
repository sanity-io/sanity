import {Code} from '@astryxdesign/core/Code'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

const styles = stylex.create({
  // `ErrorCode` always renders inside a critical-tone card, which sets `--card-muted-fg-color` to
  // the muted critical foreground colour used here
  errorCode: {
    color: 'var(--card-muted-fg-color)',
    display: 'block',
    fontSize: primitives['--sanity-font-code-1-font-size'],
    lineHeight: primitives['--sanity-font-code-1-line-height'],
    // An error message can be one very long line (a gateway's HTML page, a request URL carrying
    // the whole query). Keep its line breaks, but wrap it inside the card instead of widening the
    // scrolling result pane.
    overflowWrap: 'anywhere',
    whiteSpace: 'pre-wrap',
  },
  // A query line with a marker line under it only lines up while neither is wrapped, so this one
  // scrolls sideways inside the card instead
  aligned: {
    overflowX: 'auto',
    whiteSpace: 'pre',
  },
})

/** Code shown in the error dialog */
export function ErrorCode({
  aligned,
  children,
}: {
  /** Keep columns aligned across lines: scroll sideways instead of wrapping. */
  aligned?: boolean
  children: ReactNode
}) {
  return (
    <Code color="inherit" xstyle={[styles.errorCode, aligned && styles.aligned]}>
      {children}
    </Code>
  )
}
