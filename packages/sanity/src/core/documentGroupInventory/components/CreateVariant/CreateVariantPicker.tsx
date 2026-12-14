import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import * as stylex from '@stylexjs/stylex'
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

import {selectableVars} from '../../../../ui-components/_shared/selectable'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../../ui-components/menu/MenuDivider'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {menuOverflowScroller} from '../../../../ui-components/menuButton/menuOverflow'
import {useFocusSearchOnOpen} from '../../../../ui-components/menuButton/useFocusSearchOnOpen'
import {useMenuOverflow} from '../../../../ui-components/menuButton/useMenuOverflow'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {NativeTextField} from '../../../form/inputs/common/nativeControls'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../i18n/localeNamespaces'

const FOCUS_RING = semantic['--sanity-color-focus-ring']

const styles = stylex.create({
  // A title over its select, sharing one left edge
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: primitives['--sanity-space-2'],
  },
  // The title and its info button, on the title's text line
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: primitives['--sanity-space-1'],
  },
  // The info button's box: zero high with visible overflow, so the button is centred on the title
  // line without making the line taller
  info: {
    display: 'inline-flex',
    alignItems: 'center',
    height: 0,
    overflow: 'visible',
  },
  // The info glyph takes the muted foreground, the chevron's colour (about 4.5:1 light, 5.3:1
  // dark), rather than the bleed button's icon colour
  infoButton: {
    appearance: 'none',
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 0,
    padding: primitives['--sanity-space-1'],
    borderWidth: 0,
    borderRadius: primitives['--sanity-radius-2'],
    cursor: 'pointer',
    outline: 'none',
    backgroundColor: {
      'default': 'transparent',
      ':hover': semantic['--sanity-color-bleed-default-hovered-bg'],
      ':active': semantic['--sanity-color-bleed-default-pressed-bg'],
    },
    color: {
      'default': 'var(--card-muted-fg-color)',
      ':hover': semantic['--sanity-color-bleed-default-hovered-fg'],
      ':active': semantic['--sanity-color-bleed-default-pressed-fg'],
    },
    boxShadow: {
      'default': null,
      ':focus-visible': `inset 0 0 0 2px ${FOCUS_RING}`,
    },
  },
  infoIcon: {
    width: primitives['--sanity-font-text-0-icon-size'],
    height: primitives['--sanity-font-text-0-icon-size'],
    color: 'inherit',
  },
  // The quieter line under a select
  description: {
    minWidth: 0,
  },
  // The select, the size of the "Create variant definition" dialog's condition inputs. The height
  // is in rem, so it grows with the reader's font size. Its 1px edge takes the muted foreground,
  // the chevron's colour (about 4.5:1 light, 5.3:1 dark): the ghost button's own edge is about
  // 1.25:1 against the card, which WCAG 1.4.11 asks 3:1 for a component's boundary.
  select: {
    appearance: 'none',
    boxSizing: 'border-box',
    display: 'block',
    width: '100%',
    minWidth: 0,
    height: '2.0625rem',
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
      ':is([aria-expanded="true"])': 'var(--_sel-pressed-bg)',
    },
    color: {
      'default': 'var(--_sel-fg)',
      ':hover': 'var(--_sel-hovered-fg)',
      ':active': 'var(--_sel-pressed-fg)',
      ':is([aria-expanded="true"])': 'var(--_sel-pressed-fg)',
    },
    boxShadow: {
      'default': 'inset 0 0 0 1px var(--card-muted-fg-color)',
      ':focus-visible': `inset 0 0 0 2px ${FOCUS_RING}`,
    },
  },
  selectDisabled: {
    cursor: 'default',
    boxShadow: 'inset 0 0 0 1px var(--_sel-border)',
  },
  selectContent: {
    display: 'flex',
    alignItems: 'center',
    gap: primitives['--sanity-space-2'],
    minWidth: 0,
  },
  selectValue: {
    flexBasis: 0,
    flexGrow: 1,
    minWidth: 0,
  },
  // A glyph in the select keeps its natural size and is centred on the text line. The zero-high
  // box with visible overflow keeps it from changing the select's height.
  glyph: {
    display: 'inline-flex',
    flexShrink: 0,
    alignItems: 'center',
    height: 0,
    overflow: 'visible',
    fontSize: '0.9375rem',
    lineHeight: 0,
  },
  // The glyph of an empty select, and the chevron, are muted, whatever colour the glyph owns. A
  // variant mark paints itself in the variant colour, so it reads the colour set here.
  mutedGlyph: {
    '--variant-mark-color': 'var(--card-muted-fg-color)',
    'color': 'var(--card-muted-fg-color)',
  },
  // The menu: as wide as its select, never narrower than `MIN_MENU_WIDTH` (set inline). The search
  // field stays pinned above the list, which scrolls as in every other studio menu. Long names end
  // in an ellipsis instead of widening the menu.
  menu: {
    maxWidth: `calc(100vw - 2 * ${primitives['--sanity-space-3']})`,
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
  search: {
    flexShrink: 0,
    padding: primitives['--sanity-space-1'],
  },
  scroller: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
    overflowY: 'auto',
  },
  // The 4px top, with the search field's 4px, puts the first row 8px below the field. The 4px
  // bottom, with the menu's own 4px, puts the last row 8px above the menu's edge.
  list: {
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    gap: primitives['--sanity-space-1'],
    padding: primitives['--sanity-space-1'],
  },
  sectionLabel: {
    paddingInline: primitives['--sanity-space-3'],
    paddingBottom: primitives['--sanity-space-2'],
  },
  sectionLabelFirst: {
    paddingTop: primitives['--sanity-space-2'],
  },
  sectionLabelNext: {
    paddingTop: primitives['--sanity-space-3'],
  },
  uppercase: {
    textTransform: 'uppercase',
  },
  noMatches: {
    paddingInline: primitives['--sanity-space-3'],
    paddingBlock: primitives['--sanity-space-3'],
  },
})

// The search field is the 13px text size of the other fields in the form, 33px high
const SEARCH_STYLE: CSSProperties = {
  fontSize: 'var(--sanity-font-text-1-font-size)',
  lineHeight: 'var(--sanity-font-text-1-line-height)',
  paddingTop: 'calc(var(--sanity-space-3) - var(--sanity-font-text-1-ascender))',
  paddingBottom: 'calc(var(--sanity-space-3) - var(--sanity-font-text-1-descender))',
}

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

  const isDisabled =
    disabled ||
    // Nothing to pick opens nothing, but a disabled option that says why it is disabled
    // (Drafts that already has a draft) still opens the menu, so the reason can be read
    [...leadingOptions, ...options].every((option) => option.disabled === true && !option.subtitle)

  return (
    <div {...stylex.props(styles.field)} data-testid={`${testId}-field`}>
      {/* A plain title, not a <label>: clicking a label for a button clicks the button, which
          would open the menu from the title. The select takes its name from the title instead. */}
      <div {...stylex.props(styles.titleRow)} data-testid={`${testId}-title-row`}>
        <Text data-testid={`${testId}-title`} hasCapsize id={titleId} type="label">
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
          <button
            {...stylex.props(styles.select, isDisabled && styles.selectDisabled)}
            aria-labelledby={`${titleId} ${id}`}
            aria-describedby={description ? descriptionId : undefined}
            data-testid={`${testId}-button`}
            disabled={isDisabled}
            style={selectableVars('ghost', 'default', {disabled: isDisabled})}
            title={value?.text}
            type="button"
          >
            <span {...stylex.props(styles.selectContent)}>
              {glyph && (
                <span
                  {...stylex.props(styles.glyph, empty && styles.mutedGlyph)}
                  data-testid={`${testId}-glyph`}
                >
                  {glyph}
                </span>
              )}
              <span {...stylex.props(styles.selectValue)}>
                <Text
                  as="div"
                  color={empty ? 'secondary' : 'inherit'}
                  data-testid={`${testId}-value`}
                  hasCapsize
                  hasTruncateTooltip={false}
                  maxLines={1}
                  type={empty ? 'supporting' : 'label'}
                >
                  {value?.text ?? placeholder}
                </Text>
              </span>
              <span {...stylex.props(styles.glyph, styles.mutedGlyph)}>
                <ChevronDownIcon />
              </span>
            </span>
          </button>
        }
        menu={
          <FilterMenu
            {...stylex.props(styles.menu)}
            data-testid={testId}
            // The search field's and the list's own 4px make the 8px; the menu adds none between them
            gap={0}
            padding={1}
            style={{
              minWidth: `min(${MIN_MENU_WIDTH}, calc(100vw - 2 * var(--sanity-space-3)))`,
              width: menuWidth,
            }}
          >
            <div {...stylex.props(styles.search)}>
              <NativeTextField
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
                style={SEARCH_STYLE}
                value={filterQuery}
              />
            </div>
            {sections.length === 0 ? (
              <div {...stylex.props(styles.noMatches)} data-testid={`${testId}-no-matches`}>
                <Text color="secondary" hasCapsize type="supporting">
                  {t('navbar.filter.no-matches', {filter: filterQuery.trim()})}
                </Text>
              </div>
            ) : (
              <div {...stylex.props(menuOverflowScroller, styles.scroller)} ref={scrollerRef}>
                <div {...stylex.props(styles.list)}>
                  {sections.flatMap((section, index) => [
                    ...(index > 0 ? [<MenuDivider key={`${section.key}-divider`} />] : []),
                    ...(section.label
                      ? [
                          <div
                            key={`${section.key}-label`}
                            {...stylex.props(
                              styles.sectionLabel,
                              // The column's 4px top already sits above the first heading
                              index === 0 ? styles.sectionLabelFirst : styles.sectionLabelNext,
                            )}
                          >
                            <Text
                              as="div"
                              color="secondary"
                              hasCapsize
                              type="label"
                              xstyle={styles.uppercase}
                            >
                              {section.label}
                            </Text>
                          </div>,
                        ]
                      : []),
                    ...section.options.map(renderOption),
                  ])}
                </div>
              </div>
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
          as="div"
          color="secondary"
          data-testid={`${testId}-description`}
          hasCapsize
          id={descriptionId}
          type="supporting"
          xstyle={styles.description}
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
    <span {...stylex.props(styles.info)}>
      <Tooltip
        // Plain text, so it takes the standard tooltip's text size like every other tooltip
        content={info.text}
        placement="top"
        fallbackPlacements={['bottom']}
      >
        <button
          {...stylex.props(styles.infoButton)}
          aria-label={info.label}
          data-testid={testId}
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
          type="button"
        >
          <Icon icon={InfoOutlineIcon} xstyle={styles.infoIcon} />
        </button>
      </Tooltip>
    </span>
  )
}
