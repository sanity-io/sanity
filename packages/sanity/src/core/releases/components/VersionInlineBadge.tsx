import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentProps, type PointerEvent, type ReactNode, useRef, useState} from 'react'

import {type StateTone, themeTone} from '../../../ui-components/_shared/tones'

const styles = stylex.create({
  base: {
    borderRadius: 3,
    fontWeight: 500,
    paddingBlock: 0,
    paddingInline: 2,
    textDecoration: 'none',
  },
  // The variant banners' chip (with a glyph or `truncate`). The glyph and the name sit inside one
  // box that never breaks: the chip wraps to the next line as a unit, and a name longer than the
  // line truncates with an ellipsis (the full name stays in the DOM, and in the title while it is
  // cut short).
  chip: {
    alignItems: 'center',
    display: 'inline-flex',
    maxWidth: '100%',
    // The name is the box's baseline item, so the chip sits on the sentence's baseline
    verticalAlign: 'baseline',
    whiteSpace: 'nowrap',
  },
  // The chip's glyph (a variant's diamond, a release's mark), centred on the name
  icon: {
    alignItems: 'center',
    display: 'inline-flex',
    flex: 'none',
  },
  // The chip's name: it gives the chip its baseline and truncates when the chip is at its limit
  name: {
    alignSelf: 'baseline',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
})

// Each tone is spelled out (rather than mapped over) so the styles stay statically extractable
const toneStyles = stylex.create({
  default: {
    backgroundColor: semantic['--sanity-color-badge-default-bg'],
    color: semantic['--sanity-color-badge-default-fg'],
  },
  primary: {
    backgroundColor: semantic['--sanity-color-badge-primary-bg'],
    color: semantic['--sanity-color-badge-primary-fg'],
  },
  suggest: {
    backgroundColor: semantic['--sanity-color-badge-suggest-bg'],
    color: semantic['--sanity-color-badge-suggest-fg'],
  },
  positive: {
    backgroundColor: semantic['--sanity-color-badge-positive-bg'],
    color: semantic['--sanity-color-badge-positive-fg'],
  },
  caution: {
    backgroundColor: semantic['--sanity-color-badge-caution-bg'],
    color: semantic['--sanity-color-badge-caution-fg'],
  },
  critical: {
    backgroundColor: semantic['--sanity-color-badge-critical-bg'],
    color: semantic['--sanity-color-badge-critical-fg'],
  },
})

/**
 * An inline name chip in running text (a release, a perspective): a span in the version's tone.
 *
 * With an `icon` (a variant's diamond) or `truncate`, the chip is the variant banners' layout: the
 * glyph and the name in one box that wraps to the next line as a unit and never splits between
 * them. A name longer than the line truncates with an ellipsis; the full name stays in the DOM for
 * assistive technology, and shows as the chip's title while it is cut short.
 *
 * @internal
 */
export function VersionInlineBadge(
  props: ComponentProps<'span'> & {
    $tone?: StateTone
    /** The chip's glyph (a variant's diamond), drawn inside the chip. Implies `truncate`. */
    icon?: ReactNode
    /** Keep the chip on one line and truncate a long name, as the variant banners do. */
    truncate?: boolean
  },
) {
  const {$tone, className, icon, truncate, ...rest} = props
  if (!icon && !truncate) {
    return (
      <span
        {...rest}
        className={clsx(
          stylex.props(styles.base, toneStyles[themeTone($tone ?? 'default')]).className,
          className,
        )}
      />
    )
  }
  return <TruncatingInlineBadge {...rest} $tone={$tone} className={className} icon={icon} />
}

function TruncatingInlineBadge(
  props: ComponentProps<'span'> & {$tone?: StateTone; icon?: ReactNode},
) {
  const {$tone, className, icon, children, title, onPointerEnter, ...rest} = props
  const nameRef = useRef<HTMLSpanElement>(null)
  const [truncatedTitle, setTruncatedTitle] = useState<string | undefined>(undefined)

  // Measured when the pointer arrives, so a resize never leaves a stale title behind
  const handlePointerEnter = (event: PointerEvent<HTMLSpanElement>) => {
    const name = nameRef.current
    setTruncatedTitle(
      name && name.scrollWidth > name.clientWidth ? (name.textContent ?? undefined) : undefined,
    )
    onPointerEnter?.(event)
  }

  return (
    <span
      {...rest}
      data-inline-chip=""
      title={title ?? truncatedTitle}
      onPointerEnter={handlePointerEnter}
      className={clsx(
        stylex.props(styles.base, toneStyles[themeTone($tone ?? 'default')], styles.chip).className,
        className,
      )}
    >
      {icon ? (
        <span {...stylex.props(styles.icon)} aria-hidden="true" data-inline-chip-icon="">
          {icon}
        </span>
      ) : null}
      <span ref={nameRef} {...stylex.props(styles.name)} data-inline-chip-name="">
        {children}
      </span>
    </span>
  )
}
