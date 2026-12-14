import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {TextInput} from '@astryxdesign/core/TextInput'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AddIcon} from '@sanity/icons/Add'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CloseIcon} from '@sanity/icons/Close'
import {FilterIcon} from '@sanity/icons/Filter'
import {SearchIcon} from '@sanity/icons/Search'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentType,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Popover} from '../../../../ui-components/popover/Popover'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {StudioCard, useClickOutsideEvent} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../../i18n'
import {getVariantConditionIcon} from '../detail/variantConditionIcons'
import {type ConditionFacet} from '../util'

const styles = stylex.create({
  dialog: {
    display: 'flex',
    flexDirection: 'column',
    width: 520,
  },
  search: {
    padding: primitives['--sanity-space-2'],
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: 'var(--card-border-color)',
  },
  panes: {
    display: 'flex',
  },
  dimensions: {
    width: 240,
    borderRightWidth: 1,
    borderRightStyle: 'solid',
    borderRightColor: 'var(--card-border-color)',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: primitives['--sanity-space-1'],
    padding: primitives['--sanity-space-2'],
  },
  empty: {
    padding: primitives['--sanity-space-3'],
  },
  values: {
    flex: 1,
  },
  valuesHeader: {
    paddingBlock: primitives['--sanity-space-1'],
    paddingInline: primitives['--sanity-space-2'],
  },
  hint: {
    alignItems: 'center',
    boxSizing: 'border-box',
    display: 'flex',
    height: '100%',
    justifyContent: 'center',
    padding: primitives['--sanity-space-4'],
  },
  noShrink: {
    flex: 'none',
  },
  chipIcon: {
    display: 'block',
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
    margin: '-0.375rem',
    color: 'var(--card-icon-color)',
  },
  chipInset: {
    paddingInlineStart: primitives['--sanity-space-1'],
  },
  chipLabel: {
    color: 'var(--card-muted-fg-color)',
    whiteSpace: 'nowrap',
  },
  chips: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
    overflow: 'hidden',
    position: 'relative',
  },
  row: {
    display: 'flex',
    flexWrap: 'nowrap',
    gap: primitives['--sanity-space-2'],
  },
  measure: {
    left: 0,
    pointerEvents: 'none',
    position: 'absolute',
    top: 0,
    visibility: 'hidden',
  },
  inline: {
    display: 'inline-flex',
  },
  rule: {
    flex: 'none',
    width: 1,
    height: 20,
    backgroundColor: 'var(--card-border-color)',
  },
  filterIcon: {
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
    marginRight: -4,
    color: 'var(--card-muted-fg-color)',
  },
})

// Condition keys are authored strings ("brand", "market", …); present them title-cased.
function facetLabel(key: string): string {
  return key.charAt(0).toUpperCase() + key.slice(1)
}

/**
 * The single entry point for adding a filter — an "Add filter" button that opens a two-level menu:
 * a searchable list of dimensions, then the values for the chosen dimension (multi-select, so the
 * menu stays open). Scales to any number of dimensions without overflowing the lane, unlike a
 * dropdown-per-dimension row.
 */
function AddFilterMenu({
  facets,
  value,
  onToggleValue,
}: {
  facets: ConditionFacet[]
  value: Record<string, string[]>
  onToggleValue: (key: string, val: string) => void
}): React.JSX.Element {
  const {t} = useTranslation(variantsLocaleNamespace)
  const [open, setOpen] = useState(false)
  const [dimensionKey, setDimensionKey] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null)
  const [popoverEl, setPopoverEl] = useState<HTMLElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const contentId = useId()

  const close = useCallback(() => {
    setOpen(false)
    setDimensionKey(null)
    setQuery('')
  }, [])

  useClickOutsideEvent(close, () => [buttonEl, popoverEl])

  // The popover shows after its content mounts, and a field that is not shown cannot take the focus
  useEffect(() => {
    if (!open) return undefined
    let secondFrame: number | undefined
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => searchInputRef.current?.focus())
    })
    return () => {
      cancelAnimationFrame(firstFrame)
      if (secondFrame !== undefined) cancelAnimationFrame(secondFrame)
    }
  }, [open])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !open) return
      event.stopPropagation()
      close()
      buttonEl?.focus()
    },
    [buttonEl, close, open],
  )

  const activeFacet = facets.find((facet) => facet.key === dimensionKey)

  const matchingFacets = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return facets
    return facets.filter((facet) => facetLabel(facet.key).toLowerCase().includes(normalized))
  }, [facets, query])

  // Master-detail: dimensions on the left, the selected dimension's values on the right — both panes
  // visible at once, so choosing a dimension and toggling its values needs no back-and-forth.
  const content = (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape closes the dialog from any field inside it
    <div
      {...stylex.props(styles.dialog)}
      aria-label={t('overview.filter.add')}
      id={contentId}
      onKeyDown={handleKeyDown}
      role="dialog"
    >
      <div {...stylex.props(styles.search)}>
        <TextInput
          isLabelHidden
          label={t('overview.filter.find-dimension')}
          onChange={setQuery}
          placeholder={t('overview.filter.find-dimension')}
          ref={searchInputRef}
          startIcon={SearchIcon}
          value={query}
        />
      </div>
      <div {...stylex.props(styles.panes)}>
        {/* Left: dimensions — icon + label grouped left (flex-start); the highlighted row and the
            live value pane convey the drill, so no trailing chevron is needed. */}
        <div {...stylex.props(styles.dimensions)}>
          <div {...stylex.props(styles.list)}>
            {matchingFacets.length === 0 ? (
              <div {...stylex.props(styles.empty)}>
                <Text as="div" color="secondary" hasCapsize type="supporting">
                  {t('overview.filter.no-dimensions')}
                </Text>
              </div>
            ) : (
              matchingFacets.map((facet) => {
                const count = (value[facet.key] ?? []).length
                return (
                  <Button
                    key={facet.key}
                    aria-current={facet.key === dimensionKey ? 'true' : undefined}
                    data-testid={`variant-filter-dimension-${facet.key}`}
                    icon={getVariantConditionIcon(facet.key)}
                    justify="flex-start"
                    mode="bleed"
                    onClick={() => setDimensionKey(facet.key)}
                    selected={facet.key === dimensionKey}
                    text={count > 0 ? `${facetLabel(facet.key)} (${count})` : facetLabel(facet.key)}
                  />
                )
              })
            )}
          </div>
        </div>
        {/* Right: values of the selected dimension — a muted header names the dimension, then the
            values (text left, selected checkmark pinned right via space-between). */}
        <div {...stylex.props(styles.values)}>
          {activeFacet ? (
            <div
              {...stylex.props(styles.list)}
              aria-labelledby={`${contentId}-values`}
              role="group"
            >
              <div {...stylex.props(styles.valuesHeader)}>
                <Text
                  as="div"
                  color="secondary"
                  hasCapsize
                  id={`${contentId}-values`}
                  size="xsm"
                  weight="medium"
                >
                  {facetLabel(activeFacet.key)}
                </Text>
              </div>
              {activeFacet.values.map((val) => {
                const isSelected = (value[activeFacet.key] ?? []).includes(val)
                return (
                  <Button
                    key={val}
                    aria-pressed={isSelected}
                    data-testid={`variant-filter-value-${activeFacet.key}-${val}`}
                    iconRight={isSelected ? CheckmarkIcon : undefined}
                    justify="space-between"
                    mode="bleed"
                    onClick={() => onToggleValue(activeFacet.key, val)}
                    selected={isSelected}
                    text={val}
                  />
                )
              })}
            </div>
          ) : (
            <div {...stylex.props(styles.hint)}>
              <Text as="div" color="secondary" hasCapsize justify="center" type="supporting">
                {t('overview.filter.pick-dimension-hint')}
              </Text>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <Popover ref={setPopoverEl} content={content} open={open} placement="bottom-start" portal>
      <Button
        ref={setButtonEl}
        aria-controls={contentId}
        aria-expanded={open}
        aria-haspopup="dialog"
        icon={AddIcon}
        mode="ghost"
        onKeyDown={handleKeyDown}
        onClick={() => {
          if (open) {
            close()
          } else {
            // Default to the first dimension so the value pane is populated on open.
            setDimensionKey((prev) => prev ?? facets[0]?.key ?? null)
            setOpen(true)
          }
        }}
        selected={open}
        text={t('overview.filter.add')}
      />
    </Popover>
  )
}

const NOOP = (): void => {}

interface ActiveChip {
  key: string
  val: string
  icon: ComponentType
  /** The value, shown as the chip text. */
  label: string
  /** "Dimension: value", used as the tooltip (and the only cue when collapsed to an icon). */
  title: string
}

/**
 * A single active filter value, shown as a removable chip carrying its dimension icon. When
 * `iconOnly` (the overflow-collapsed state) it drops the value text and surfaces it via a tooltip.
 */
function FilterChip({
  chip,
  iconOnly,
  onRemove,
}: {
  chip: ActiveChip
  iconOnly: boolean
  onRemove: () => void
}): React.JSX.Element {
  const {t} = useTranslation(variantsLocaleNamespace)
  const ChipIcon = chip.icon
  const body = (
    <StudioCard border padding={1} radius={2} tone="primary" xstyle={styles.noShrink}>
      <HStack align="center" gap={2}>
        <div {...stylex.props(styles.chipInset)}>
          <Icon icon={ChipIcon} xstyle={styles.chipIcon} />
        </div>
        {!iconOnly && (
          <Text as="div" hasCapsize type="supporting" xstyle={styles.chipLabel}>
            {chip.label}
          </Text>
        )}
        <Button
          aria-label={t('overview.filter.remove-value.aria-label', {title: chip.title})}
          icon={CloseIcon}
          mode="bleed"
          onClick={onRemove}
          paddingY={1}
          tooltipProps={{content: t('overview.filter.remove-value')}}
        />
      </HStack>
    </StudioCard>
  )

  // Collapsed chips are just an icon; the tooltip carries the dimension + value.
  return iconOnly ? (
    <Tooltip
      content={
        <Text as="div" hasCapsize type="supporting">
          {chip.title}
        </Text>
      }
      portal
    >
      <div {...stylex.props(styles.noShrink)}>{body}</div>
    </Tooltip>
  ) : (
    body
  )
}

/**
 * The active filter chips, in a flexible zone that never scrolls: a hidden, always-expanded copy is
 * measured against the visible zone's width, and when the full chips would overflow they all collapse
 * to icon-only (tooltip-labelled). The zone flexes, so "Add filter" and "Clear filters" beside it stay
 * pinned and always visible.
 */
function ActiveChips({
  chips,
  onRemove,
}: {
  chips: ActiveChip[]
  onRemove: (key: string, val: string) => void
}): React.JSX.Element {
  const [collapsed, setCollapsed] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const measureRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const measure = measureRef.current
    if (!container || !measure) return undefined
    const observer = new ResizeObserver(() => {
      setCollapsed(measure.scrollWidth > container.clientWidth)
    })
    observer.observe(container)
    observer.observe(measure)
    return () => observer.disconnect()
  }, [])

  return (
    <div {...stylex.props(styles.chips)} ref={containerRef}>
      <HStack align="center" gap={2} wrap="nowrap">
        {chips.map((chip) => (
          <FilterChip
            chip={chip}
            iconOnly={collapsed}
            key={`${chip.key}:${chip.val}`}
            onRemove={() => onRemove(chip.key, chip.val)}
          />
        ))}
      </HStack>
      {/* Hidden, always-expanded copy — measured to decide whether the visible chips must collapse. */}
      <div {...stylex.props(styles.measure, styles.row)} aria-hidden ref={measureRef}>
        {chips.map((chip) => (
          <FilterChip
            chip={chip}
            iconOnly={false}
            key={`measure-${chip.key}:${chip.val}`}
            onRemove={NOOP}
          />
        ))}
      </div>
    </div>
  )
}

/**
 * Faceted filter bar for the variant definitions overview, rendered in the shared DocumentTable's
 * filter-tabs slot. A bordered "Filters" group with a single "Add filter" entry point (a searchable
 * dimension menu, derived from the data) and a removable chip per active value. Selecting narrows the
 * list — OR within a dimension, AND across dimensions. The single entry point scales to any number of
 * dimensions without overflowing the lane.
 *
 * @internal
 */
export function VariantConditionFilters({
  facets,
  value,
  onChange,
}: {
  facets: ConditionFacet[]
  value: Record<string, string[]>
  onChange: (next: Record<string, string[]>) => void
}): React.JSX.Element | null {
  const {t} = useTranslation(variantsLocaleNamespace)

  const activeChips: ActiveChip[] = Object.entries(value).flatMap(([key, values]) =>
    values.map((val) => ({
      key,
      val,
      icon: getVariantConditionIcon(key),
      label: val,
      title: `${facetLabel(key)}: ${val}`,
    })),
  )
  const hasActive = activeChips.length > 0

  const toggleValue = useCallback(
    (key: string, val: string) => {
      const current = value[key] ?? []
      const next = current.includes(val) ? current.filter((v) => v !== val) : [...current, val]
      const updated = {...value}
      if (next.length > 0) updated[key] = next
      else delete updated[key]
      onChange(updated)
    },
    [onChange, value],
  )

  if (facets.length === 0) return null

  return (
    // Fill the lane when there are chips (so Clear pins right and the chips zone can measure its
    // available width); shrink to content when there are none, so the empty bar stays compact.
    <StudioCard border padding={1} radius={2} xstyle={hasActive ? undefined : styles.inline}>
      <HStack align="center" gap={2} wrap="nowrap">
        <Icon icon={FilterIcon} xstyle={styles.filterIcon} />

        <div {...stylex.props(styles.noShrink)}>
          <AddFilterMenu facets={facets} onToggleValue={toggleValue} value={value} />
        </div>

        {hasActive && (
          <>
            {/* Thin rule separating the add control from the active-value chips. */}
            <div {...stylex.props(styles.rule)} />
            <ActiveChips chips={activeChips} onRemove={toggleValue} />
            <div {...stylex.props(styles.noShrink)}>
              <Button
                icon={CloseIcon}
                mode="bleed"
                onClick={() => onChange({})}
                text={t('overview.filter.clear-all')}
                tone="primary"
              />
            </div>
          </>
        )}
      </HStack>
    </StudioCard>
  )
}
