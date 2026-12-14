import {Icon} from '@astryxdesign/core/Icon'
import {Spinner} from '@astryxdesign/core/Spinner'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type ComponentType, useId} from 'react'

import {selectableVars} from '../../../../ui-components/_shared/selectable'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton, type MenuButtonProps} from '../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {BoundaryElementProvider} from '../../../astryx'

const FOCUS_RING = semantic['--sanity-color-focus-ring']

const styles = stylex.create({
  trigger: {
    appearance: 'none',
    boxSizing: 'border-box',
    display: 'block',
    width: '100%',
    minHeight: '2.0625rem',
    margin: 0,
    paddingBlock: 0,
    paddingInline: primitives['--sanity-space-3'],
    borderWidth: 0,
    borderRadius: primitives['--sanity-radius-2'],
    cursor: 'pointer',
    font: 'inherit',
    outline: 'none',
    textAlign: 'start',
    backgroundColor: {
      'default': 'var(--_sel-bg)',
      ':hover': 'var(--_sel-hovered-bg)',
      ':active': 'var(--_sel-pressed-bg)',
      ':is([data-selected])': 'var(--_sel-pressed-bg)',
    },
    color: {
      'default': 'var(--_sel-fg)',
      ':hover': 'var(--_sel-hovered-fg)',
      ':active': 'var(--_sel-pressed-fg)',
      ':is([data-selected])': 'var(--_sel-pressed-fg)',
    },
    boxShadow: {
      'default': 'inset 0 0 0 1px var(--_sel-border)',
      ':hover': 'inset 0 0 0 1px var(--_sel-hovered-border)',
      ':focus-visible': `inset 0 0 0 2px ${FOCUS_RING}`,
    },
  },
  triggerDisabled: {
    cursor: 'default',
  },
  content: {
    display: 'flex',
    alignItems: 'center',
    gap: primitives['--sanity-space-3'],
    minWidth: 0,
  },
  title: {
    flexGrow: 1,
    minWidth: 0,
  },
  icon: {
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
    margin: '-0.375rem',
    flexShrink: 0,
    color: 'var(--card-icon-color)',
  },
})
/**
 * The trigger. `MenuButton` hands a button component its `selected` state while the menu is open,
 * which an element name would not receive, so the open state is drawn from it.
 */
function ConditionTrigger(
  props: {selected?: boolean} & Omit<ComponentProps<'button'>, 'className' | 'ref'>,
) {
  const {selected, style, ...rest} = props

  return (
    <button
      {...rest}
      {...stylex.props(styles.trigger, rest.disabled && styles.triggerDisabled)}
      data-selected={selected ? '' : undefined}
      style={style}
    />
  )
}

/**
 * One entry in a condition dropdown: a configured condition key, or one of its values.
 *
 * @internal
 */
export interface ConditionMenuOption {
  value: string
  title: string
  description?: string
  icon?: ComponentType
}

interface ConditionMenuOwnProps {
  onSelect: (value: string) => void
  options: readonly ConditionMenuOption[]
  selected?: ConditionMenuOption
  /**
   * Base test id. The trigger gets `${testId}-menu-button`, the list `${testId}-menu`, and each
   * row `${testId}-option-${value}`.
   */
  testId: string
}

/**
 * `MenuButton` wires the list up by cloning the `menu` element with `onItemClick`, `onEscape`,
 * `aria-labelledby` and friends, so the wrapper must forward the remaining `Menu` props.
 */
type ConditionMenuProps = ConditionMenuOwnProps &
  Omit<ComponentProps<typeof Menu>, 'children' | 'onSelect' | 'selected'>

interface ConditionMenuButtonProps extends ConditionMenuOwnProps {
  disabled?: boolean
  invalid?: boolean
  /** Stable field name. Stays in the accessible name after a value is chosen. */
  label: string
  loading?: boolean
  placeholder: string
  /** Id of the error text for this trigger. Set while `invalid` is true. */
  describedBy?: string
}

const POPOVER_PROPS: MenuButtonProps['popover'] = {
  constrainSize: true,
  fallbackPlacements: ['top-start'],
  matchReferenceWidth: true,
  placement: 'bottom-start',
  tone: 'default',
}

/**
 * The list behind a condition dropdown. Rows follow the workspace switcher: icon, title, and
 * description, with the current choice pressed and checked.
 *
 * @internal
 */
export function ConditionMenu(props: ConditionMenuProps): React.JSX.Element {
  const {onSelect, options, selected, testId, ...menuProps} = props

  return (
    <Menu data-testid={`${testId}-menu`} {...menuProps}>
      {options.map((option) => {
        const isSelected = option.value === selected?.value

        return (
          <MenuItem
            aria-checked={isSelected}
            data-testid={`${testId}-option-${option.value}`}
            icon={option.icon}
            iconRight={isSelected ? CheckmarkIcon : undefined}
            key={option.value}
            onClick={isSelected ? undefined : () => onSelect(option.value)}
            pressed={isSelected}
            role="menuitemradio"
            selected={isSelected}
            text={option.title}
            __unstable_subtitle={option.description}
          />
        )
      })}
    </Menu>
  )
}

/**
 * A select-like dropdown for one half of a condition (the key or its value). The trigger keeps a
 * single line in every state so picking never shifts the surrounding form; the options open in a
 * popover the width of the trigger.
 *
 * @internal
 */
export function ConditionMenuButton(props: ConditionMenuButtonProps): React.JSX.Element {
  const {
    disabled = false,
    describedBy,
    invalid = false,
    label,
    loading = false,
    onSelect,
    options,
    placeholder,
    selected,
    testId,
  } = props
  const id = useId()
  const SelectedIcon = selected?.icon
  const accessibleName = `${label}, ${selected ? selected.title : placeholder}`

  return (
    // The dialog is the boundary element otherwise, and `constrainSize` would cap the list at the
    // space left inside it; the popover is portaled, so it can use the whole viewport.
    <BoundaryElementProvider element={document.body}>
      <MenuButton
        button={
          <ConditionTrigger
            aria-describedby={describedBy}
            aria-invalid={invalid ? 'true' : undefined}
            aria-label={accessibleName}
            data-testid={`${testId}-menu-button`}
            disabled={disabled || loading}
            style={selectableVars('ghost', invalid ? 'critical' : 'default', {
              disabled: disabled || loading,
            })}
            type="button"
          >
            <span {...stylex.props(styles.content)}>
              {SelectedIcon ? <Icon icon={SelectedIcon} xstyle={styles.icon} /> : null}
              <span {...stylex.props(styles.title)}>
                <Text
                  as="div"
                  color={!selected || invalid ? 'secondary' : 'inherit'}
                  hasCapsize
                  hasTruncateTooltip={false}
                  maxLines={1}
                  type="label"
                >
                  {selected ? selected.title : placeholder}
                </Text>
              </span>
              {loading ? (
                <Spinner size="sm" />
              ) : (
                <Icon icon={ChevronDownIcon} xstyle={styles.icon} />
              )}
            </span>
          </ConditionTrigger>
        }
        id={id}
        menu={
          <ConditionMenu
            onSelect={onSelect}
            options={options}
            selected={selected}
            testId={testId}
          />
        }
        popover={POPOVER_PROPS}
      />
    </BoundaryElementProvider>
  )
}
