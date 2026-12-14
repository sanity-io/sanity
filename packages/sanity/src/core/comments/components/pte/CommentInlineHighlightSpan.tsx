import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type RefAttributes} from 'react'

import {sx, useRootTheme} from '../../../../kit'

// The comments highlight is the `yellow` hue (COMMENTS_HIGHLIGHT_HUE_KEY)
const styles = stylex.create({
  base: {
    boxSizing: 'border-box',
    transitionDuration: '100ms',
    transitionProperty: 'background-color, border-color',
    transitionTimingFunction: 'ease',
  },
  // Make sure that child elements appropriately blend with the background of the highlight span
  multiply: {
    mixBlendMode: {'default': null, ':is(*) *': 'multiply'},
  },
  screen: {
    mixBlendMode: {'default': null, ':is(*) *': 'screen'},
  },
  // Colors used when a comment is added or being authored
  added: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-yellow-100']}, ${primitives['--sanity-palette-yellow-800']})`,
    borderBottomColor: `light-dark(${primitives['--sanity-palette-yellow-300']}, ${primitives['--sanity-palette-yellow-700']})`,
    borderBottomStyle: 'solid',
    borderBottomWidth: 2,
  },
  // Colors used when a comment is added and it is a nested comment
  addedNested: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-yellow-200']}, ${primitives['--sanity-palette-yellow-700']})`,
    borderBottomColor: `light-dark(${primitives['--sanity-palette-yellow-400']}, ${primitives['--sanity-palette-yellow-600']})`,
  },
  addedHovered: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-yellow-200']}, ${primitives['--sanity-palette-yellow-700']})`,
    borderBottomColor: `light-dark(${primitives['--sanity-palette-yellow-400']}, ${primitives['--sanity-palette-yellow-600']})`,
  },
})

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
  const {ref, children, isAdded, isAuthoring, isHovered, isNested, className, style, ...rest} =
    props
  const {scheme} = useRootTheme()

  const state = isAdded ? 'added' : isAuthoring ? 'authoring' : undefined
  const stylexProps = sx(
    [
      styles.base,
      scheme === 'dark' ? styles.screen : styles.multiply,
      state && styles.added,
      state === 'added' && isNested && styles.addedNested,
      state === 'added' && !isNested && isHovered && styles.addedHovered,
    ],
    className,
    style,
  )

  return (
    <span
      {...rest}
      {...stylexProps}
      data-hovered={isHovered ? 'true' : 'false'}
      data-inline-comment-nested={isNested ? 'true' : 'false'}
      data-inline-comment-state={state}
      ref={ref}
    >
      {children}
    </span>
  )
}
