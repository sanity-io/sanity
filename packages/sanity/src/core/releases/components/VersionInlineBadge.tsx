import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentProps, type PointerEvent, type ReactNode, useRef, useState} from 'react'

import {type BadgeTone} from '../../../kit'

// Keyed by `BadgeTone`; colours are read through the `--card-badge-*` variables the nearest Card
// publishes, so they follow tone and scheme.
const badgeStyles = stylex.create({
  base: {
    borderRadius: 3,
    textDecoration: 'none',
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 2,
    paddingRight: 2,
    fontWeight: 500,
  },
  default: {
    color: 'var(--card-badge-default-fg-color)',
    backgroundColor: 'var(--card-badge-default-bg-color)',
  },
  neutral: {
    color: 'var(--card-badge-neutral-fg-color)',
    backgroundColor: 'var(--card-badge-neutral-bg-color)',
  },
  primary: {
    color: 'var(--card-badge-primary-fg-color)',
    backgroundColor: 'var(--card-badge-primary-bg-color)',
  },
  suggest: {
    color: 'var(--card-badge-suggest-fg-color)',
    backgroundColor: 'var(--card-badge-suggest-bg-color)',
  },
  positive: {
    color: 'var(--card-badge-positive-fg-color)',
    backgroundColor: 'var(--card-badge-positive-bg-color)',
  },
  caution: {
    color: 'var(--card-badge-caution-fg-color)',
    backgroundColor: 'var(--card-badge-caution-bg-color)',
  },
  critical: {
    color: 'var(--card-badge-critical-fg-color)',
    backgroundColor: 'var(--card-badge-critical-bg-color)',
  },
})

const styles = stylex.create({
  /**
   * The variant banners' chip (with a glyph or `truncate`). The glyph and the name sit inside one
   * box that never breaks: the chip wraps to the next line as a unit, and a name longer than the
   * line truncates with an ellipsis (the full name stays in the DOM, and in the title while it is
   * cut short).
   */
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    whiteSpace: 'nowrap',
    maxWidth: '100%',
    // Inside a variant banner's lead (`data-lead-with-chip`) the chip may shrink below its name
    minWidth: {'default': null, ':is([data-lead-with-chip] > *)': 0},
    // The name is the box's baseline item, so the chip sits on the sentence's baseline
    verticalAlign: 'baseline',
  },
  /** The chip's glyph (a variant's diamond, a release's mark), centred on the name. */
  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    flex: 'none',
  },
  /** The chip's name: it gives the chip its baseline and truncates when the chip is at its limit. */
  name: {
    alignSelf: 'baseline',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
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
    $tone?: BadgeTone
    /** The chip's glyph (a variant's diamond), drawn inside the chip. Implies `truncate`. */
    icon?: ReactNode
    /** Keep the chip on one line and truncate a long name, as the variant banners do. */
    truncate?: boolean
    /** StyleX styles from the caller, applied after the chip's own. */
    xstyle?: stylex.StyleXStyles
  },
) {
  const {$tone, className, icon, truncate, xstyle, ...rest} = props
  if (!icon && !truncate) {
    return (
      <span
        {...rest}
        className={clsx(
          stylex.props(badgeStyles.base, badgeStyles[$tone ?? 'default'], xstyle).className,
          className,
        )}
      />
    )
  }
  return (
    <TruncatingInlineBadge
      {...rest}
      $tone={$tone}
      className={className}
      icon={icon}
      xstyle={xstyle}
    />
  )
}

function TruncatingInlineBadge(
  props: ComponentProps<'span'> & {
    $tone?: BadgeTone
    icon?: ReactNode
    xstyle?: stylex.StyleXStyles
  },
) {
  const {$tone, className, icon, children, title, onPointerEnter, xstyle, ...rest} = props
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
        stylex.props(badgeStyles.base, badgeStyles[$tone ?? 'default'], styles.chip, xstyle)
          .className,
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
