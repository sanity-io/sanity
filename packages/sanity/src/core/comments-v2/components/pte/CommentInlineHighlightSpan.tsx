import * as stylex from '@stylexjs/stylex'
import {type RefAttributes} from 'react'

import {useColorSchemeValue} from '../../../studio/colorScheme'

// The colours are the comments highlight hue (yellow) of `@sanity/color`, for the light and dark
// scheme. They are the `added`, `added` + hovered and `added` + nested steps, 100/800, 200/700 and
// 200/700 for the background and 300/700, 400/600 and 400/600 for the border.
const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    transitionDuration: '100ms',
    transitionProperty: 'background-color, border-color',
    transitionTimingFunction: 'ease',
  },
  added: {
    backgroundColor: 'light-dark(#fcf3bb, #3b220c)',
    borderBottomWidth: 2,
    borderBottomStyle: 'solid',
    borderBottomColor: 'light-dark(#f7d455, #653a0b)',
  },
  addedHovered: {
    backgroundColor: 'light-dark(#f9e994, #653a0b)',
    borderBottomWidth: 2,
    borderBottomStyle: 'solid',
    borderBottomColor: 'light-dark(#f9bc15, #965908)',
  },
  addedNested: {
    backgroundColor: 'light-dark(#f9e994, #653a0b)',
    borderBottomWidth: 2,
    borderBottomStyle: 'solid',
    borderBottomColor: 'light-dark(#f9bc15, #965908)',
  },
  authoring: {
    backgroundColor: 'light-dark(#fcf3bb, #3b220c)',
    borderBottomWidth: 2,
    borderBottomStyle: 'solid',
    borderBottomColor: 'light-dark(#f7d455, #653a0b)',
  },
})

// Child elements have to blend with the background of the highlight span. StyleX cannot style
// descendants it does not render, so the rule lives in a stylesheet that React hoists into the head
// once, however many highlights are on the page.
const BLEND_CSS = `
[data-comment-highlight-blend="multiply"] * {
  mix-blend-mode: multiply;
}
[data-comment-highlight-blend="screen"] * {
  mix-blend-mode: screen;
}
`

interface CommentInlineHighlightSpanProps {
  children: React.ReactNode
  isAdded?: boolean
  isAuthoring?: boolean
  isHovered?: boolean
  isNested?: boolean
}

/**
 * @internal
 */
export function CommentInlineHighlightSpan(
  props: CommentInlineHighlightSpanProps &
    React.HTMLProps<HTMLSpanElement> &
    RefAttributes<HTMLSpanElement>,
) {
  const {ref, children, isAdded, isAuthoring, isHovered, isNested, ...rest} = props
  const isDark = useColorSchemeValue() === 'dark'

  const state = isAdded ? 'added' : isAuthoring ? 'authoring' : undefined

  const sx = stylex.props(
    styles.root,
    state === 'added' &&
      (isNested ? styles.addedNested : isHovered ? styles.addedHovered : styles.added),
    state === 'authoring' && styles.authoring,
  )

  return (
    <span
      {...rest}
      className={[sx.className, rest.className].filter(Boolean).join(' ')}
      data-comment-highlight-blend={isDark ? 'screen' : 'multiply'}
      data-hovered={isHovered ? 'true' : 'false'}
      data-inline-comment-nested={isNested ? 'true' : 'false'}
      data-inline-comment-state={state}
      ref={ref}
      style={{...sx.style, ...rest.style}}
    >
      <style href="sanity-comment-highlight-blend" precedence="default">
        {BLEND_CSS}
      </style>
      {children}
    </span>
  )
}
