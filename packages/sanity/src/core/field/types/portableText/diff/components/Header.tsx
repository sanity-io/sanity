import {Heading} from '@astryxdesign/core/Heading'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

const styles = stylex.create({
  size0: {
    fontSize: primitives['--sanity-font-heading-0-font-size'],
    lineHeight: primitives['--sanity-font-heading-0-line-height'],
  },
  size1: {
    fontSize: primitives['--sanity-font-heading-1-font-size'],
    lineHeight: primitives['--sanity-font-heading-1-line-height'],
  },
  size2: {
    fontSize: primitives['--sanity-font-heading-2-font-size'],
    lineHeight: primitives['--sanity-font-heading-2-line-height'],
  },
})

const headingSizes: Record<string, typeof styles.size0> = {
  h1: styles.size2,
  h2: styles.size1,
  h3: styles.size0,
  h4: styles.size0,
  h5: styles.size0,
  h6: styles.size0,
}

export function Header({style, children}: {style: string; children: ReactNode}): React.JSX.Element {
  return (
    <Heading display="inline" level={2} xstyle={headingSizes[style]}>
      {children}
    </Heading>
  )
}
