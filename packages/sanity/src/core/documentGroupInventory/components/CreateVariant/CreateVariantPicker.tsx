import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {
  // oxlint-disable-next-line no-restricted-imports -- the trigger lays out icon + value + chevron as custom children, which the studio Button wrapper does not support (same as ConditionMenuButton)
  Button as UIButton,
  Label,
  TextInput,
} from '@sanity/ui'
import {MenuDivider} from '@sanity/ui/menu'
import {
  type ComponentProps,
  type ComponentType,
  type CSSProperties,
  type ReactElement,
  useId,
  useState,
} from 'react'
import {Box, Flex, Icon, type IconProps, Text} from 'ui5'

import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {menuOverflowScroller} from '../../../../ui-components/menuButton/menuOverflow.css'
import {useFocusSearchOnOpen} from '../../../../ui-components/menuButton/useFocusSearchOnOpen'
import {useMenuOverflow} from '../../../../ui-components/menuButton/useMenuOverflow'
import {useStableMenuWidth} from '../../../../ui-components/menuButton/useStableMenuWidth'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../i18n/localeNamespaces'
import {createVariantPickerLabel, createVariantPickerTrigger} from './CreateVariant.css'
import {createVariantPickerMenu} from './CreateVariantPicker.css'

export interface CreateVariantPickerOption {
  key: string
  text: string
  /** An element, so the trigger can show it beside the value as the menu row does. */
  icon?: ReactElement
}

const NO_OPTIONS: CreateVariantPickerOption[] = []

const TRIGGER_VALUE_STYLE: CSSProperties = {color: 'var(--card-fg-color)'}
// The bleed matches ConditionMenuButton's chevron, so both select-like triggers line up.
const TRIGGER_CHEVRON_STYLE = {
  'margin': '-0.375rem',
  '--icon-color': 'var(--card-muted-fg-color)',
} as CSSProperties

/**
 * The menu does not move the focus to an item when it opens (not even for a keyboard open): the
 * search field takes it, see `useFocusSearchOnOpen`.
 */
const FilterMenu: ComponentType<ComponentProps<typeof Menu>> = (props) => (
  <Menu {...props} shouldFocus={null} />
)

export const CreateVariantPicker: ComponentType<{
  icon: IconProps['icon']
  label: string
  description?: string
  leadingOptions?: CreateVariantPickerOption[]
  /** A heading above `leadingOptions`, shown while they have a match. */
  leadingLabel?: string
  options: CreateVariantPickerOption[]
  /** A heading above `options`, shown while they have a match. */
  optionsLabel?: string
  /** The search field's placeholder; "Search…" when absent. */
  filterPlaceholder?: string
  value: CreateVariantPickerOption | undefined
  onChange: (key: string) => void
  disabled: boolean
  testId: string
}> = ({
  icon,
  label,
  description,
  leadingOptions = NO_OPTIONS,
  leadingLabel,
  options,
  optionsLabel,
  filterPlaceholder,
  value,
  onChange,
  disabled,
  testId,
}) => {
  const {t} = useTranslation(studioLocaleNamespace)
  const id = useId()
  const descriptionId = useId()
  const [filterQuery, setFilterQuery] = useState('')
  const focusSearchField = useFocusSearchOnOpen()
  const {menuRef, menuStyle, lockMenuWidth, resetMenuWidth} = useStableMenuWidth()
  const {scrollerRef, onOpen: scrollListToSelection} = useMenuOverflow()

  const query = filterQuery.trim().toLowerCase()

  const matches = (option: CreateVariantPickerOption) =>
    query.length === 0 || option.text.toLowerCase().includes(query)

  const sections = [
    {key: 'leading', label: leadingLabel, options: leadingOptions.filter(matches)},
    {key: 'options', label: optionsLabel, options: options.filter(matches)},
  ].filter((section) => section.options.length > 0)

  const renderOption = (option: CreateVariantPickerOption) => (
    <MenuItem
      key={option.key}
      aria-checked={option.key === value?.key}
      icon={option.icon}
      role="menuitemradio"
      text={option.text}
      pressed={option.key === value?.key}
      onClick={() => onChange(option.key)}
    />
  )

  return (
    <>
      <Flex gap={3} className={createVariantPickerLabel}>
        <Icon icon={icon} size={1} aria-hidden />
        <div>
          <Text size={1} weight="medium" as="label" htmlFor={id}>
            {label}
          </Text>
          {description && (
            <Text size={1} muted as="div" id={descriptionId}>
              {description}
            </Text>
          )}
        </div>
      </Flex>
      <div className={createVariantPickerTrigger}>
        <MenuButton
          id={id}
          onClose={() => {
            resetMenuWidth()
            setFilterQuery('')
          }}
          onOpen={() => {
            lockMenuWidth()
            scrollListToSelection()
          }}
          button={
            <UIButton
              data-testid={`${testId}-button`}
              aria-describedby={description ? descriptionId : undefined}
              mode="ghost"
              padding={2}
              width="fill"
              disabled={disabled || leadingOptions.length + options.length === 0}
            >
              {/* Reads as a select: the value fills the row and truncates, the chevron sits at
                  the right edge, muted. Composed here so no style reaches into the button. The
                  colours follow the button's card tone, which ui5 Text and Icon do not. */}
              <Flex alignItems="center" gap={2}>
                {value?.icon ? (
                  <Text size={1} as="span" trim={true}>
                    {value.icon}
                  </Text>
                ) : null}
                <Box flexGrow={1} minWidth="0">
                  <Text
                    as="div"
                    size={1}
                    style={TRIGGER_VALUE_STYLE}
                    trim={true}
                    truncate={1}
                    weight="medium"
                  >
                    {value?.text ?? ''}
                  </Text>
                </Box>
                <Icon aria-hidden icon={ChevronDownIcon} size={1} style={TRIGGER_CHEVRON_STYLE} />
              </Flex>
            </UIButton>
          }
          menu={
            <FilterMenu
              className={createVariantPickerMenu}
              data-testid={testId}
              padding={1}
              ref={menuRef}
              style={menuStyle}
            >
              <Box flexShrink={0} padding={1}>
                <TextInput
                  aria-label={
                    filterPlaceholder ?? t('document-group.create-variant.filter-placeholder')
                  }
                  ref={focusSearchField}
                  fontSize={1}
                  onChange={(event) => setFilterQuery(event.currentTarget.value)}
                  placeholder={
                    filterPlaceholder ?? t('document-group.create-variant.filter-placeholder')
                  }
                  radius={2}
                  value={filterQuery}
                />
              </Box>
              {sections.length === 0 ? (
                <Box data-testid={`${testId}-no-matches`} paddingX={3} paddingY={3}>
                  <Text muted size={1}>
                    {t('navbar.filter.no-matches', {filter: filterQuery.trim()})}
                  </Text>
                </Box>
              ) : (
                <Flex
                  className={menuOverflowScroller}
                  flexDirection="column"
                  flexGrow={1}
                  flexShrink={1}
                  minHeight="0"
                  overflowY="auto"
                  ref={scrollerRef}
                >
                  <Flex
                    flexDirection="column"
                    flexShrink={0}
                    gap={1}
                    paddingX={1}
                    paddingBottom={1}
                  >
                    {sections.flatMap((section, index) => [
                      ...(index > 0 ? [<MenuDivider key={`${section.key}-divider`} />] : []),
                      ...(section.label
                        ? [
                            <Box
                              key={`${section.key}-label`}
                              paddingX={3}
                              paddingTop={3}
                              paddingBottom={2}
                            >
                              <Label muted size={1} style={{textTransform: 'uppercase'}}>
                                {section.label}
                              </Label>
                            </Box>,
                          ]
                        : []),
                      ...section.options.map(renderOption),
                    ])}
                  </Flex>
                </Flex>
              )}
            </FilterMenu>
          }
          popover={{
            constrainSize: true,
            fallbackPlacements: ['bottom-end'],
            overflow: 'hidden',
            placement: 'bottom-start',
            portal: true,
          }}
        />
      </div>
    </>
  )
}
