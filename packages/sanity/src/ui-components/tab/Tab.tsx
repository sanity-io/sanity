import {type ElementType, type HTMLProps, type ReactNode, type RefAttributes} from 'react'

import {Button} from '../button/Button'
import {type ButtonTone} from '../tones/tones'

/**
 * @internal
 *
 * Padding and font sizes are fixed in Studio UI <Tab> components.
 */
export type TabProps = {
  'aria-controls'?: string
  /** Ignored: the `TabList` moves focus between its tabs. */
  'focused'?: boolean
  'icon'?: ElementType | ReactNode
  'id'?: string
  /** The text of the tab. A tab without one renders its children. */
  'label'?: string
  'selected'?: boolean
  'tone'?: ButtonTone
  /**
   * A studio-only extension: the tab is a button, so it can lead and end with an icon.
   */
  'iconRight'?: ReactNode
}

/**
 * Customized Sanity UI <Tab> with limited layout options.
 *
 * `@sanity/ui` 5's `Tabs.Tab` takes its id and `aria-controls` from the `Tabs` root, so it cannot
 * carry the ids call sites link their panels with. A tab is therefore the studio bleed button with
 * the tab role, `aria-selected` and a roving tab index: the same colours as the v4 tab, driven by
 * `selected`. Use it inside a `TabList`, which handles arrow key navigation.
 *
 * @internal
 */
export function Tab({
  ref,
  focused: _focused,
  label,
  selected,
  tone = 'default',
  ...props
}: TabProps &
  Omit<HTMLProps<HTMLButtonElement>, 'as' | 'size' | 'label' | 'width'> &
  RefAttributes<HTMLButtonElement>) {
  return (
    <Button
      {...props}
      aria-selected={Boolean(selected)}
      mode="bleed"
      ref={ref}
      role="tab"
      selected={selected}
      tabIndex={selected ? 0 : -1}
      text={label}
      tone={tone}
      tooltipProps={null}
      type="button"
    />
  )
}
