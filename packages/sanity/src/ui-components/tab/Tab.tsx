import {Tab as AstryxTab} from '@astryxdesign/core/TabList'
import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type ReactNode, type RefAttributes} from 'react'

import {renderIcon} from '../_shared/icon'
import {type StateTone} from '../_shared/tones'

const styles = stylex.create({
  content: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--spacing-1)',
  },
  // Astryx reserves the semibold width of a label with a hidden second copy of the text, which a
  // tab's text content then repeats. Generated content reserves the same width and stays out of
  // the text content.
  label: {
    'display': 'inline-grid',
    'textAlign': 'center',
    '::after': {
      content: 'attr(data-label)',
      gridRowStart: 1,
      gridColumnStart: 1,
      alignSelf: 'center',
      visibility: 'hidden',
      pointerEvents: 'none',
      fontWeight: 'var(--font-weight-semibold)',
    },
  },
  labelText: {
    gridRowStart: 1,
    gridColumnStart: 1,
    alignSelf: 'center',
  },
})

/**
 * @internal
 *
 * Padding and font sizes are fixed in Studio UI <Tab> components.
 */
export type TabProps = {
  'aria-controls'?: string
  /** Not used: the `TabList` the tab sits in decides which tab is focused. */
  'focused'?: boolean
  'icon'?: React.ElementType | ReactNode
  /** The value of the tab: the `value` of the `TabList` it sits in is compared to it. */
  'id': string
  'label'?: string
  /**
   * Not used: a tab is selected when the `value` of the `TabList` it sits in is its `id`. Kept so
   * the call sites that said which tab was selected still type-check.
   */
  'selected'?: boolean
  /** Not used: tabs are not toned. */
  'tone'?: StateTone
  /**
   * Content after the label, such as a badge or a status dot.
   */
  'iconRight'?: React.ReactNode
}

/**
 * Customized Astryx <Tab> with limited layout options. It must sit in an Astryx `TabList`, whose
 * `value` and `onChange` decide and report the selected tab.
 *
 * @internal
 */
export function Tab({
  ref,
  'aria-controls': ariaControls,
  icon,
  iconRight,
  id,
  label = '',
  onClick,
  'focused': _focused,
  'selected': _selected,
  'tone': _tone,
  ...props
}: TabProps &
  Omit<HTMLProps<HTMLButtonElement>, 'as' | 'size' | 'label' | 'id'> &
  RefAttributes<HTMLButtonElement>) {
  const content =
    label || iconRight ? (
      <span {...stylex.props(styles.content)}>
        {label ? (
          <span {...stylex.props(styles.label)} data-label={label}>
            <span {...stylex.props(styles.labelText)}>{label}</span>
          </span>
        ) : null}
        {iconRight}
      </span>
    ) : null

  return (
    <AstryxTab
      {...(props as Record<string, unknown>)}
      endContent={content}
      icon={renderIcon(icon)}
      id={id}
      label=""
      onClick={onClick as never}
      panelId={ariaControls}
      ref={ref}
      value={id}
    />
  )
}
