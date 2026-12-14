import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
// oxlint-disable-next-line no-restricted-imports -- the select is a ghost Button holding its own layout (glyph, value, chevron); Studio's Button only takes text and icons
import {Box, Button as UIButton, Eyebrow, Flex, Text} from '@sanity/ui'
import {
  type ComponentProps,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
  useCallback,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {CreateVariantInfoTooltipContext} from 'sanity/_singletons'

import {Button} from '../../../../ui-components/button/Button'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../../ui-components/menu/MenuDivider'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {menuOverflowScroller} from '../../../../ui-components/menuButton/menuOverflow.css'
import {useFocusSearchOnOpen} from '../../../../ui-components/menuButton/useFocusSearchOnOpen'
import {useMenuOverflow} from '../../../../ui-components/menuButton/useMenuOverflow'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {Popover} from '../../../../ui-components/popover/Popover'
import {TextInput} from '../../../../ui-components/textInput/TextInput'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../i18n/localeNamespaces'
import {
  createVariantPickerDescription,
  createVariantPickerField,
  createVariantPickerGlyph,
  createVariantPickerInfo,
  createVariantPickerInfoButton,
  createVariantPickerMenu,
  createVariantPickerMutedGlyph,
  createVariantPickerSectionLabel,
  createVariantPickerSelect,
  createVariantPickerTitleRow,
} from './CreateVariantPicker.css'

/**
 * The narrowest a select's menu opens, whatever the select's width: wide enough for a long variant
 * name on one line. In rem, so it grows with the reader's font size.
 *
 * @internal
 */
export const MIN_MENU_WIDTH = '18rem'

export interface CreateVariantPickerOption {
  key: string
  text: string
  /** The glyph of the option's menu row. */
  icon?: ComponentProps<typeof MenuItem>['icon']
  /** The glyph in the select while the option is picked. Falls back to `icon`. */
  selectIcon?: ReactNode
  /** A second, quieter line under the text of the option's menu row. */
  subtitle?: string
  /**
   * Listed but not pickable. The row stays in its usual place, so an option that is taken for the
   * picked values does not look like it is missing; `subtitle` says why.
   */
  disabled?: boolean
}

const NO_OPTIONS: CreateVariantPickerOption[] = []

/**
 * The menu does not move the focus to an item when it opens (not even for a keyboard open): the
 * search field takes it, see `useFocusSearchOnOpen`.
 */
const FilterMenu: ComponentType<ComponentProps<typeof Menu>> = (props) => (
  <Menu {...props} shouldFocus={null} />
)

/**
 * A Sanity icon in a box as wide as the ink it paints, so its left edge is the ink's left edge.
 * Sanity icons draw into a 25-unit box with their own margins; without this the Drafts dot and
 * the documents icon would start further right than the variant mark. The icon keeps its natural
 * size: it is shifted by a negative margin, never shrunk or cropped.
 */
export function TrimmedGlyph({children}: {children: ReactNode}) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    // Measured afresh each time, so a box whose icon changes or goes away keeps no old width
    box.style.width = ''
    const svg = box.querySelector('svg')
    if (!svg) return
    svg.style.flexShrink = '0'
    svg.style.marginLeft = '0px'
    const origin = svg.getBoundingClientRect().left
    let left = Infinity
    let right = -Infinity
    for (const shape of svg.querySelectorAll('path, circle, rect, ellipse, polygon')) {
      const rect = shape.getBoundingClientRect()
      if (!rect.width) continue
      left = Math.min(left, rect.left)
      right = Math.max(right, rect.right)
    }
    if (right <= left) return
    box.style.width = `${right - left}px`
    svg.style.marginLeft = `${origin - left}px`
  })
  return (
    <span ref={ref} style={TRIMMED_STYLE}>
      {children}
    </span>
  )
}

const TRIMMED_STYLE: CSSProperties = {
  alignItems: 'center',
  display: 'inline-flex',
  flexShrink: 0,
  // Not centred: centring would take back half of the icon's negative margin
  justifyContent: 'flex-start',
  overflow: 'visible',
}

/**
 * One field of the Create variant form: a title over a full-width select that opens a searchable
 * menu. The select is the size of the Variants tool's "Create variant definition" dialog inputs:
 * 13px text in a 33px box, the glyph on the left and the chevron pinned to the right edge.
 */
export const CreateVariantPicker: ComponentType<{
  label: string
  /**
   * What the field is for, shown in a tooltip from an info button after the title, on hover and
   * on keyboard focus. `infoLabel` names the button.
   */
  info?: {text: string; label: string}
  /** A quieter line under the select, which the select is described by. */
  description?: string
  leadingOptions?: CreateVariantPickerOption[]
  /** A heading above `leadingOptions`, shown while they have a match. */
  leadingLabel?: string
  options: CreateVariantPickerOption[]
  /** A heading above `options`, shown while they have a match. */
  optionsLabel?: string
  /** The search field's placeholder; "Search…" when absent. */
  filterPlaceholder?: string
  /** The hint shown, muted, while nothing is picked. */
  placeholder?: string
  /** The glyph shown, muted, while nothing is picked. */
  emptyIcon: ReactNode
  value: CreateVariantPickerOption | undefined
  onChange: (key: string) => void
  disabled: boolean
  testId: string
  /** The select button's id, so the form can move focus to it. Generated when absent. */
  selectId?: string
}> = ({
  label,
  info,
  description,
  leadingOptions = NO_OPTIONS,
  leadingLabel,
  options,
  optionsLabel,
  filterPlaceholder,
  placeholder,
  emptyIcon,
  value,
  onChange,
  disabled,
  testId,
  selectId,
}) => {
  const {t} = useTranslation(studioLocaleNamespace)
  const generatedId = useId()
  const id = selectId ?? generatedId
  const titleId = useId()
  const descriptionId = useId()
  const [filterQuery, setFilterQuery] = useState('')
  const [menuWidth, setMenuWidth] = useState<number | undefined>(undefined)
  const focusSearchField = useFocusSearchOnOpen()
  const {scrollerRef: overflowRef, onOpen: scrollListToSelection} = useMenuOverflow()
  // The list stays mounted while the menu is closed, so it keeps its scroll position. Each change
  // to the search starts it at the top again; each open is handled by `useMenuOverflow`.
  const listElement = useRef<HTMLDivElement | null>(null)
  const scrollListToTop = useCallback(() => {
    if (listElement.current) listElement.current.scrollTop = 0
  }, [])
  const scrollerRef = useCallback(
    (element: HTMLDivElement | null) => {
      listElement.current = element
      const cleanup = overflowRef(element)
      return () => {
        listElement.current = null
        cleanup?.()
      }
    },
    [overflowRef],
  )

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
      __unstable_subtitle={option.subtitle}
      aria-checked={option.key === value?.key}
      icon={option.icon}
      role="menuitemradio"
      text={option.text}
      pressed={option.key === value?.key}
      disabled={option.disabled}
      onClick={() => onChange(option.key)}
    />
  )

  const empty = typeof value === 'undefined'
  const glyph = empty ? emptyIcon : (value.selectIcon ?? (value.icon as ReactNode))

  return (
    <div className={createVariantPickerField} data-testid={`${testId}-field`}>
      {/* A plain title, not a <label>: clicking a label for a button clicks the button, which
          would open the menu from the title. The select takes its name from the title instead. */}
      <div className={createVariantPickerTitleRow} data-testid={`${testId}-title-row`}>
        <Text size={1} weight="medium" id={titleId} data-testid={`${testId}-title`}>
          {label}
        </Text>
        {info && <InfoButton info={info} testId={`${testId}-info`} />}
      </div>
      <MenuButton
        id={id}
        onClose={() => setFilterQuery('')}
        onOpen={() => {
          // The menu is as wide as its select, and never narrower than MIN_MENU_WIDTH.
          const trigger = document.getElementById(id)
          setMenuWidth(trigger ? trigger.getBoundingClientRect().width : undefined)
          // The top of the list, or the selected option
          scrollListToSelection()
        }}
        button={
          <UIButton
            aria-labelledby={`${titleId} ${id}`}
            aria-describedby={description ? descriptionId : undefined}
            className={createVariantPickerSelect}
            data-testid={`${testId}-button`}
            disabled={
              disabled ||
              // Nothing to pick opens nothing, but a disabled option that says why it is disabled
              // (Drafts that already has a draft) still opens the menu, so the reason can be read
              [...leadingOptions, ...options].every(
                (option) => option.disabled === true && !option.subtitle,
              )
            }
            level="secondary"
            title={value?.text}
          >
            <Flex alignItems="center" flexGrow={1} gap={2} minWidth="0">
              {glyph && (
                <span
                  className={empty ? createVariantPickerMutedGlyph : createVariantPickerGlyph}
                  data-testid={`${testId}-glyph`}
                >
                  {glyph}
                </span>
              )}
              <Box flexGrow={1} minWidth="0">
                <Text
                  data-testid={`${testId}-value`}
                  muted={empty}
                  size={1}
                  truncate={1}
                  weight={empty ? undefined : 'medium'}
                >
                  {value?.text ?? placeholder}
                </Text>
              </Box>
              <span className={createVariantPickerMutedGlyph}>
                <ChevronDownIcon />
              </span>
            </Flex>
          </UIButton>
        }
        menu={
          <FilterMenu
            className={createVariantPickerMenu}
            data-testid={testId}
            gap={0}
            padding={1}
            style={{
              minWidth: `min(${MIN_MENU_WIDTH}, calc(100vw - 2 * var(--sui-space-3)))`,
              width: menuWidth,
            }}
          >
            <Box flexShrink={0} padding={1}>
              <TextInput
                // Named by the same text it shows, so a field with its own placeholder (the variant
                // search) is not announced as the generic "Search…".
                aria-label={
                  filterPlaceholder ?? t('document-group.create-variant.filter-placeholder')
                }
                ref={focusSearchField}
                onChange={(event) => {
                  setFilterQuery(event.currentTarget.value)
                  scrollListToTop()
                }}
                placeholder={
                  filterPlaceholder ?? t('document-group.create-variant.filter-placeholder')
                }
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
                {/* The 4px top, with the search field's 4px, puts the first row 8px below the field.
                The 4px bottom, with the menu's own 4px, puts the last row 8px above the menu's
                edge. */}
                <Flex flexDirection="column" flexShrink={0} gap={1} paddingX={1} paddingY={1}>
                  {sections.flatMap((section, index) => [
                    ...(index > 0 ? [<MenuDivider key={`${section.key}-divider`} />] : []),
                    ...(section.label
                      ? [
                          <Box
                            key={`${section.key}-label`}
                            paddingX={3}
                            // The column's 4px top already sits above the first heading
                            paddingTop={index === 0 ? 2 : 3}
                            paddingBottom={2}
                          >
                            <Eyebrow
                              as="div"
                              className={createVariantPickerSectionLabel}
                              muted
                              size={1}
                            >
                              {section.label}
                            </Eyebrow>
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
          // The menu opens from the select's left edge and extends right. If that leaves the
          // viewport, the popover shifts to stay inside it.
          fallbackPlacements: ['top-start'],
          overflow: 'hidden',
          placement: 'bottom-start',
          portal: true,
          preventOverflow: true,
        }}
      />
      {description && (
        <Text
          className={createVariantPickerDescription}
          data-testid={`${testId}-description`}
          id={descriptionId}
          muted
          size={1}
        >
          {description}
        </Text>
      )}
    </div>
  )
}

/**
 * A small info button after a field's title. Its text shows in Studio's standard tooltip, on hover
 * and on keyboard focus, above the button. The button sits in a zero-high box, so it does not change
 * the height of the title line.
 */
function InfoButton({info, testId}: {info: {text: string; label: string}; testId: string}) {
  const reportShown = use(CreateVariantInfoTooltipContext)
  const id = useId()
  // The tooltip shows while the button is hovered or focused
  const hovered = useRef(false)
  const focused = useRef(false)
  const report = () => reportShown?.(id, hovered.current || focused.current)

  useEffect(() => {
    // The tooltip closes on any Escape while it shows, wherever the focus is, so the button forgets
    // its hover and focus then too. The form reads the report first: it listens in the capture phase.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !(hovered.current || focused.current)) return
      hovered.current = false
      focused.current = false
      reportShown?.(id, false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      reportShown?.(id, false)
    }
  }, [id, reportShown])

  return (
    <span className={createVariantPickerInfo}>
      <Tooltip
        // Plain text, so it takes the standard tooltip's text size like every other tooltip
        content={info.text}
        placement="top"
        fallbackPlacements={['bottom']}
      >
        <Button
          aria-label={info.label}
          className={createVariantPickerInfoButton}
          data-testid={testId}
          icon={InfoOutlineIcon}
          mode="bleed"
          tooltipProps={null}
          onBlur={() => {
            focused.current = false
            report()
          }}
          onFocus={() => {
            focused.current = true
            report()
          }}
          onMouseEnter={() => {
            hovered.current = true
            report()
          }}
          onMouseLeave={() => {
            hovered.current = false
            report()
          }}
        />
      </Tooltip>
    </span>
  )
}
