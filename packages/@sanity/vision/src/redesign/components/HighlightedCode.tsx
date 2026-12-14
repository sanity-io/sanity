import {type ThemedToken} from '@pierre/highlights/core'
import {type CSSProperties, Fragment, useEffect, useMemo, useState} from 'react'
import {
  rem,
  useTheme,
  useTheme_v2 as useThemeV2,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import {createHighlightSpecs} from '../../codemirror/useCodemirrorTheme'
import {visionSyntaxProperties} from '../util/codeDiffTheme'
import {cx} from '../util/cx'
import {type CodeHighlighter, type HighlightedCodeLanguage} from './highlightCode.lazy'
import * as styles from './HighlightedCode.module.css'

export type {HighlightedCodeLanguage}

let loadedHighlighter: CodeHighlighter | null = null
let pendingLoader: Promise<CodeHighlighter> | null = null

function loadHighlighter(): Promise<CodeHighlighter> {
  if (loadedHighlighter) return Promise.resolve(loadedHighlighter)
  if (!pendingLoader) {
    pendingLoader = import('./highlightCode.lazy')
      .then((mod) => {
        loadedHighlighter = mod.default
        return mod.default
      })
      .catch((error: unknown) => {
        pendingLoader = null
        throw error
      })
  }
  return pendingLoader
}

export interface HighlightedCodeProps {
  'code': string
  'language': HighlightedCodeLanguage
  'size'?: 0 | 1 | 2 | 3 | 4
  'className'?: string
  'data-testid'?: string
}

interface HighlightedResult {
  code: string
  language: HighlightedCodeLanguage
  tokens: ThemedToken[][]
}

const FONT_STYLE_ITALIC = 1
const FONT_STYLE_BOLD = 2

/**
 * Syntax-highlighted code block backed by `@pierre/highlights`, lazy-loaded on demand per language.
 * Renders plain code in the same `<pre><code>` geometry while the grammar loads so nothing shifts.
 */
export function HighlightedCode({
  code,
  language,
  size = 1,
  className,
  'data-testid': testId,
}: HighlightedCodeProps) {
  const theme = useTheme()
  const {font} = useThemeV2()
  const codeSize = font.code.sizes[size]
  const syntaxProperties = useMemo(
    () => visionSyntaxProperties(createHighlightSpecs(theme)),
    [theme],
  )

  const syncTokens = useMemo(
    () => loadedHighlighter?.highlightSync(code, language) ?? null,
    [code, language],
  )

  const [asyncResult, setAsyncResult] = useState<HighlightedResult | null>(null)

  useEffect(() => {
    if (syncTokens !== null) return undefined

    let cancelled = false
    void loadHighlighter()
      .then((highlighter) => highlighter.highlight(code, language))
      .then((tokens) => {
        if (!cancelled) {
          setAsyncResult({code, language, tokens})
        }
      })
      .catch(() => {
        // Leave plain code rendered if loading or highlighting fails
      })

    return () => {
      cancelled = true
    }
  }, [code, language, syncTokens])

  const tokens =
    syncTokens ??
    (asyncResult && asyncResult.code === code && asyncResult.language === language
      ? asyncResult.tokens
      : null)

  const style = {
    ...syntaxProperties,
    '--vision-syntax-foreground': 'var(--card-code-fg-color, var(--card-fg-color))',
    'fontFamily': font.code.family,
    'fontSize': rem(codeSize.fontSize),
    'lineHeight': rem(codeSize.lineHeight),
  } as CSSProperties

  return (
    <pre
      className={cx(styles.code, className)}
      data-language={language}
      data-testid={testId}
      style={style}
    >
      <code>
        {tokens
          ? tokens.map((line, lineIndex) => (
              // Lines are static slices of `code` and never reorder independently
              // oxlint-disable-next-line react/no-array-index-key
              <Fragment key={lineIndex}>
                {lineIndex > 0 ? '\n' : null}
                {line.map((token, tokenIndex) =>
                  token.color || token.fontStyle ? (
                    <span
                      // Tokens within a line never reorder independently
                      // oxlint-disable-next-line react/no-array-index-key
                      key={tokenIndex}
                      style={{
                        color: token.color,
                        fontStyle:
                          token.fontStyle && token.fontStyle & FONT_STYLE_ITALIC
                            ? 'italic'
                            : undefined,
                        fontWeight:
                          token.fontStyle && token.fontStyle & FONT_STYLE_BOLD ? 'bold' : undefined,
                      }}
                    >
                      {token.content}
                    </span>
                  ) : (
                    token.content
                  ),
                )}
              </Fragment>
            ))
          : code}
      </code>
    </pre>
  )
}
