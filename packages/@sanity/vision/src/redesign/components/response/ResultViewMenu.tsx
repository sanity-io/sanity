import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {type ComponentType} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Button, Text} from 'ui5'

import {visionLocaleNamespace} from '../../../i18n'
import {StableLabel} from '../StableLabel'
import {VisionMenu, VisionMenuButton, VisionMenuItem} from '../VisionMenu'

/** A way the result panel can show the result */
export interface ResultViewOption<View extends string> {
  id: View
  label: string
  /** Shown before the label, in the menu and on the button while the view is shown */
  icon: ComponentType
}

export interface ResultViewMenuProps<View extends string> {
  /**
   * Accessible name of the button, naming the shown view. Defaults to the result view's.
   * Another panel that reuses the menu, such as the params view, passes its own.
   */
  buttonLabel?: string
  /** Accessible name of the menu. Defaults to the result view's */
  menuLabel?: string
  /** The views to choose from, in menu order */
  views: readonly ResultViewOption<View>[]
  /**
   * Every view name the button can read, also of views that are offered only some of the time,
   * so it is as wide as the widest from the start. Defaults to the names of `views`.
   */
  labels?: readonly string[]
  value: View
  onChange: (view: View) => void
  /** Prefix of the button, menu and item test ids, which differ per panel that has a menu */
  testId?: string
  /** Where the menu opens, under the button's end by default */
  placement?: 'bottom-start' | 'bottom-end'
}

/**
 * The result panel's view selector: a dropdown naming the shown view, listing the others
 */
export function ResultViewMenu<View extends string>({
  buttonLabel,
  menuLabel,
  views,
  labels,
  value,
  onChange,
  testId = 'vision-result-view',
  placement = 'bottom-end',
}: ResultViewMenuProps<View>) {
  const {t} = useTranslation(visionLocaleNamespace)
  const active = views.find((view) => view.id === value) ?? views[0]

  return (
    <VisionMenuButton
      button={
        <Button
          aria-label={buttonLabel ?? t('vision.result.view.button', {view: active.label})}
          data-testid={`${testId}-button`}
          iconEnd={ChevronDownIcon}
          iconStart={active.icon}
          // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
          level="secondary"
        >
          <Text size={1} trim weight="medium">
            <StableLabel labels={labels ?? views.map((view) => view.label)} value={active.label} />
          </Text>
        </Button>
      }
      menu={
        <VisionMenu
          aria-label={menuLabel ?? t('vision.result.view.label')}
          data-testid={`${testId}-menu`}
        >
          {views.map((view) => (
            <VisionMenuItem
              aria-checked={view.id === active.id}
              data-testid={`${testId}-${view.id}`}
              icon={view.icon}
              iconRight={view.id === active.id ? CheckmarkIcon : undefined}
              key={view.id}
              onClick={() => onChange(view.id)}
              role="menuitemradio"
              text={view.label}
            />
          ))}
        </VisionMenu>
      }
      placement={placement}
    />
  )
}
