import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {lazy, Suspense} from 'react'

// The error screens render with the code of the whole studio, or without it when a chunk can no
// longer load: the highlighting code block loads on its own, and plain text stands in until it has
const CodeBlock = lazy(() => import('./CodeBlock.lazy'))

const styles = stylex.create({
  pre: {
    fontFamily: primitives['--sanity-font-family-mono'],
    fontSize: primitives['--sanity-font-code-0-font-size'],
    lineHeight: primitives['--sanity-font-code-0-line-height'],
    margin: 0,
    overflowX: 'auto',
    whiteSpace: 'pre',
    width: '100%',
  },
})

/**
 * Code on an error screen (a stack trace, a snippet): plain, unhighlighted text in an Astryx code
 * block that loads when the screen shows.
 *
 * @internal
 */
export function ErrorCodeBlock({code}: {code: string}) {
  return (
    <Suspense fallback={<pre {...stylex.props(styles.pre)}>{code}</pre>}>
      <CodeBlock
        code={code}
        container="section"
        hasCopyButton={false}
        hasLanguageLabel={false}
        width="100%"
      />
    </Suspense>
  )
}
