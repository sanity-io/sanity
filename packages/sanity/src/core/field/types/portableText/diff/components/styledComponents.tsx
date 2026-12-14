import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type RefAttributes} from 'react'

import {mergeStyleXProps} from '../../../../../form/components/mergeStyleXProps'

const styles = stylex.create({
  inlineBox: {
    alignItems: 'center',
    display: 'inline',
  },
  inlineFlex: {
    display: 'inline-flex',
  },
  changed: {
    cursor: 'pointer',
  },
  previewContainer: {
    alignItems: 'center',
    display: 'inline-flex',
  },
  paddedStart: {
    paddingLeft: primitives['--sanity-space-1'],
  },
  popoverContainer: {
    maxHeight: '40vh',
    minWidth: 160,
    overflowY: 'auto',
  },
  popoverPadding: {
    padding: primitives['--sanity-space-3'],
  },
})

// The preview of an annotation or an inline object is dimmed beside its chevron: its title and
// icons, which the studio's previews render in markup of their own
const DIMMED_CSS = `
[data-pt-diff-preview] [data-pt-diff-inline-box] svg,
[data-pt-diff-preview] [data-pt-diff-inline-box] [data-testid="inline-preview-title"] {
  opacity: 0.5;
}
`

/**
 * The text and previews of a changed block. `data-changed` makes it clickable.
 */
export function InlineBox(
  props: ComponentProps<'div'> & {'inlineFlex'?: boolean; 'data-changed'?: string},
) {
  const {className, inlineFlex, style, ...rest} = props
  const merged = mergeStyleXProps(
    stylex.props(
      styles.inlineBox,
      inlineFlex && styles.inlineFlex,
      rest['data-changed'] !== undefined && styles.changed,
    ),
    {className, style},
  )

  return <div data-pt-diff-inline-box="" {...rest} {...merged} />
}

/** Holds the preview of an annotation or an inline object, and dims it. */
export function PreviewContainer(
  props: ComponentProps<'div'> & RefAttributes<HTMLDivElement> & {paddedStart?: boolean},
) {
  const {children, className, paddedStart, style, ...rest} = props
  const merged = mergeStyleXProps(
    stylex.props(styles.previewContainer, paddedStart && styles.paddedStart),
    {className, style},
  )

  return (
    <div data-pt-diff-preview="" {...rest} {...merged}>
      <style href="sanity-portable-text-diff-preview" precedence="default">
        {DIMMED_CSS}
      </style>
      {children}
    </div>
  )
}

/** The content of the popover of an annotation or an inline object. */
export function PopoverContainer(props: ComponentProps<'div'> & RefAttributes<HTMLDivElement>) {
  const {className, style, ...rest} = props
  const merged = mergeStyleXProps(stylex.props(styles.popoverPadding, styles.popoverContainer), {
    className,
    style,
  })

  return <div {...rest} {...merged} />
}
