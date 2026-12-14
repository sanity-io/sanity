import {
  type ElementType,
  type HTMLProps,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type Ref,
} from 'react'

import {type MenuPopoverProps} from '../menu/MenuPopover'
import {
  type FlexChildProps,
  type MarginProps,
  type OverflowProps,
  type PaddingProps,
  type Radius,
  type Responsive,
  type SizeProps,
} from '../props'

/** @public */
export type AutocompleteOpenButtonProps = ComponentPropsWithoutRef<'button'>

/** @public */
export interface BaseAutocompleteOption {
  value: string
}

/**
 * The props of the box around the options in the popup.
 *
 * @beta
 */
export type AutocompleteListBoxProps = FlexChildProps &
  MarginProps &
  OverflowProps &
  PaddingProps &
  SizeProps &
  Omit<HTMLProps<HTMLDivElement>, 'as' | 'children' | 'ref'>

/** @public */
export interface AutocompleteProps<Option extends BaseAutocompleteOption = BaseAutocompleteOption> {
  border?: boolean
  customValidity?: string
  filterOption?: (query: string, option: Option) => boolean
  fontSize?: number | readonly (number | null | undefined)[]
  icon?: ElementType | ReactNode
  id: string
  /** @beta */
  listBox?: AutocompleteListBoxProps
  loading?: boolean
  onChange?: (value: string) => void
  onQueryChange?: (query: string | null) => void
  onSelect?: (value: string) => void
  /** @beta */
  openButton?: boolean | AutocompleteOpenButtonProps
  /** @beta */
  openOnFocus?: boolean
  /** The options to render. */
  options?: Option[]
  padding?: Responsive<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9>
  popover?: Omit<MenuPopoverProps, 'open'> &
    Pick<HTMLProps<HTMLDivElement>, 'onMouseEnter' | 'onMouseLeave'>
  prefix?: ReactNode
  radius?: Responsive<Radius>
  /** @beta */
  relatedElements?: HTMLElement[]
  /** The callback function for rendering each option. */
  renderOption?: (option: Option) => React.JSX.Element
  /**
   * Renders the popup yourself: put `content` (the options, or `null` when there are none) in a
   * popover that is shown unless `hidden`, and hand `ref` to its element.
   *
   * @beta
   */
  renderPopover?: (
    props: {
      content: React.JSX.Element | null
      hidden: boolean
      inputElement: HTMLInputElement | null
      onMouseEnter: () => void
      onMouseLeave: () => void
    },
    ref: Ref<HTMLDivElement>,
  ) => ReactNode
  renderValue?: (value: string, option?: Option) => string
  suffix?: ReactNode
  /**
   * The current value. A changed `value` replaces the value shown and drops a pending query,
   * unless it equals the value shown (a parent echoing `onChange`). A selection or clear shows
   * until `value` changes, and changing `value` to `undefined` keeps the value shown.
   */
  value?: string
}
