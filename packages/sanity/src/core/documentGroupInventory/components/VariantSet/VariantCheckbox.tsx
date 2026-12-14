import {Icon} from '@astryxdesign/core/Icon'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {LockIcon} from '@sanity/icons/Lock'
import {RemoveIcon} from '@sanity/icons/Remove'
import * as stylex from '@stylexjs/stylex'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {mergeStyleXProps} from '../../../form/components/mergeStyleXProps'
import {bodyMarker, checkMarker, rowMarker} from './markers.stylex'
import {SELECTION} from './selectionTokens.stylex'

const FOCUS_RING = semantic['--sanity-color-focus-ring']

// The quietest colour that still reaches the 3:1 WCAG asks of a control's boundary against the
// row: a checkbox's border at rest, so the column reads as a rail
const restBorder = (background: string) =>
  `light-dark(color-mix(in srgb, var(--card-fg-color) 51%, ${background}), color-mix(in srgb, var(--card-fg-color) 38%, ${background}))`

const styles = stylex.create({
  cell: {
    'display': 'flex',
    // Hidden at rest, in a gutter that is always reserved, so nothing moves when it shows. It shows
    // on the row's hover and on keyboard focus inside the row, always on a device without hover,
    // and everywhere once anything is checked. Visibility keeps its box: a hidden checkbox is out
    // of the accessibility tree and the tab order until it shows.
    'visibility': {
      'default': 'hidden',
      '@media (hover: none)': 'visible',
      [stylex.when.ancestor(':hover', rowMarker)]: 'visible',
      [stylex.when.ancestor(':focus-within', rowMarker)]: 'visible',
      [stylex.when.ancestor(':has(input:is(:checked, :indeterminate))', bodyMarker)]: 'visible',
    },
    '--selection-checkbox-border': {
      default: restBorder('var(--card-bg-color)'),
      // The resting border reaches 3:1 against the header's own, muted, background
      [stylex.when.ancestor(':is(header:not(:hover, :focus-within))', rowMarker)]: restBorder(
        'var(--card-muted-bg-color)',
      ),
      [stylex.when.ancestor(':is(:hover, :focus-within):not([data-current])', rowMarker)]:
        'var(--card-fg-color)',
      // An empty box's border takes the inverted text colour, so it shows on the blue
      [stylex.when.ancestor(':is([data-current])', rowMarker)]: SELECTION.openTitle,
    },
  },
  // A lock always shows: it says why, not what you can do
  blocked: {
    visibility: 'visible',
    display: 'inline-flex',
    // The checkbox's own box, so a locked header or row is exactly as tall as the others
    inlineSize: 17,
    blockSize: 17,
    alignItems: 'center',
    justifyContent: 'center',
    color: {
      default: 'var(--card-muted-fg-color)',
      [stylex.when.ancestor(':is([data-current])', rowMarker)]: SELECTION.openSubtitle,
    },
  },
  lock: {
    // Trimmed, so the lock takes the checkbox's place without growing the row
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
    margin: '-0.375rem',
    color: 'inherit',
  },
  root: {
    position: 'relative',
    display: 'block',
    inlineSize: 17,
    blockSize: 17,
  },
  input: {
    'appearance': 'none',
    'position': 'absolute',
    'inset': 0,
    'margin': 0,
    'opacity': 0,
    'cursor': 'pointer',
    'zIndex': 1,
    // The hit area reaches into the row's padding, but not over the mark
    '::before': {
      content: '""',
      display: 'block',
      position: 'absolute',
      insetBlock: `calc(-1 * ${primitives['--sanity-space-3']})`,
      insetInlineStart: `calc(-1 * ${primitives['--sanity-space-3']})`,
      insetInlineEnd: `calc(-1 * ${primitives['--sanity-space-1']})`,
    },
  },
  box: {
    boxSizing: 'border-box',
    display: 'flex',
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: primitives['--sanity-radius-1'],
    pointerEvents: 'none',
    fontSize: 17,
    boxShadow: {
      default: 'inset 0 0 0 1px var(--selection-checkbox-border)',
      [stylex.when.siblingBefore(':focus-visible', checkMarker)]: `inset 0 0 0 2px ${FOCUS_RING}`,
    },
  },
  boxReadOnly: {
    opacity: 0.6,
  },
  boxOn: {
    backgroundColor: {
      default: SELECTION.checkboxFill,
      [stylex.when.ancestor(':is([data-current])', rowMarker)]: SELECTION.checkboxTick,
    },
    color: {
      default: SELECTION.checkboxTick,
      [stylex.when.ancestor(':is([data-current])', rowMarker)]: SELECTION.checkboxFill,
    },
    boxShadow: {
      default: `inset 0 0 0 1px ${SELECTION.checkboxFill}`,
      [stylex.when.ancestor(':is([data-current])', rowMarker)]:
        `inset 0 0 0 1px ${SELECTION.checkboxTick}`,
      [stylex.when.siblingBefore(':focus-visible', checkMarker)]: `inset 0 0 0 2px ${FOCUS_RING}`,
    },
  },
})

/**
 * The selection checkbox at the far left of every inventory row and group header. It is always
 * there: quiet at rest, full contrast on hover, focus or when checked (see `rowStyles`).
 *
 * A row's checkbox is not a tab stop of its own: the row is, and Space on it toggles the checkbox.
 * A group header has nothing else to focus, so its checkbox is a tab stop.
 *
 * A row or group that cannot be selected (its release is scheduled) shows a lock in the checkbox's
 * place, with a tooltip giving the reason and what to do, so the column keeps its shape. It keeps
 * the checkbox's name and tab stop, read with the reason; keyboard users also get the reason as the
 * row's description.
 *
 * @internal
 */
export function VariantCheckbox({
  label,
  checked,
  indeterminate,
  locked,
  blockedReason,
  tabbable = true,
  onChange,
}: {
  /** The accessible name, such as "Select Summer". */
  label: string
  checked: boolean
  indeterminate?: boolean
  /** Whether the selection is frozen, as it is while a deletion is in flight. */
  locked?: boolean
  /** Why this checkbox cannot be checked. Shown as a tooltip. */
  blockedReason?: string
  /** Whether the checkbox is a tab stop. A row's is not, since the row itself is. */
  tabbable?: boolean
  /** Called with the requested state, and whether Shift was held, for range selection. */
  onChange: (checked: boolean, options: {shiftKey: boolean}) => void
}) {
  if (blockedReason) {
    return (
      <Tooltip content={blockedReason}>
        <span
          {...mergeStyleXProps(stylex.props(styles.cell, styles.blocked), {
            className: 'selection-checkbox',
          })}
          aria-label={`${label}. ${blockedReason}`}
          data-blocked=""
          data-testid="selection-lock"
          role="img"
          tabIndex={tabbable ? 0 : -1}
        >
          {/*
           * The same icon, at the same size, as the lock on a scheduled release in the navbar's
           * releases menu. Its colour comes from the row: muted, or inverted on the open row.
           */}
          <Icon icon={LockIcon} xstyle={styles.lock} />
        </span>
      </Tooltip>
    )
  }

  const on = checked || indeterminate

  return (
    <span {...mergeStyleXProps(stylex.props(styles.cell), {className: 'selection-checkbox'})}>
      <span {...stylex.props(styles.root)}>
        <input
          {...stylex.props(checkMarker, styles.input)}
          aria-label={label}
          checked={checked}
          ref={(element) => {
            if (element) element.indeterminate = Boolean(indeterminate)
          }}
          tabIndex={tabbable ? undefined : -1}
          disabled={locked}
          type="checkbox"
          onChange={(event) =>
            onChange(event.currentTarget.checked, {
              // A checkbox's change comes from a click, keyboard or pointer, which carries the modifier
              shiftKey: 'shiftKey' in event.nativeEvent && event.nativeEvent.shiftKey === true,
            })
          }
        />
        <span {...stylex.props(styles.box, on && styles.boxOn, locked && styles.boxReadOnly)}>
          {indeterminate ? <RemoveIcon /> : checked ? <CheckmarkIcon /> : null}
        </span>
      </span>
    </span>
  )
}
