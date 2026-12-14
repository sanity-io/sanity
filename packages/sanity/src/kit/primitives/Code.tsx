import * as stylex from '@stylexjs/stylex'
import {lazy, Suspense, type ElementType, type ReactNode} from 'react'

import {sx} from '../sx'
import {type KitProps} from './types'
import {typographyElement, type TypographyOwnProps} from './typography'

const CodeHighlight = lazy(() => import('./CodeHighlight.lazy'))

const styles = stylex.create({
  block: {whiteSpace: 'pre', overflow: 'auto'},
  inline: {whiteSpace: 'pre-wrap'},
  code: {fontFamily: 'inherit', fontSize: 'inherit', lineHeight: 'inherit'},
})

export interface CodeOwnProps extends TypographyOwnProps {
  /** A language `react-refractor` has registered: the code is highlighted with the syntax colours */
  language?: string
  /** A `span` instead of a `pre`, for code in a line of text */
  inline?: boolean
}

/** @internal */
export type CodeProps<E extends ElementType = 'pre'> = KitProps<CodeOwnProps, E>

/**
 * Monospace code. `size` is 0 to 4. With a `language` and a string for children, the code is
 * highlighted, once the highlighter has loaded.
 * @internal
 */
export function Code<E extends ElementType = 'pre'>(props: CodeProps<E>) {
  const {language, inline, ...rest} = props as CodeOwnProps & Record<string, unknown>
  const wrap = (children: ReactNode): ReactNode =>
    language && typeof children === 'string' ? (
      <Suspense fallback={<code {...sx(styles.code)}>{children}</code>}>
        <CodeHighlight language={language} value={children} />
      </Suspense>
    ) : (
      <code {...sx(styles.code)}>{children}</code>
    )
  return typographyElement({
    ui: 'Code',
    family: 'code',
    tag: inline ? 'span' : 'pre',
    props: {'data-language': language, ...rest},
    extra: [inline ? styles.inline : styles.block],
    wrap,
  })
}
