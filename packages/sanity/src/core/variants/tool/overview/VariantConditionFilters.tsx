import {AddIcon} from '@sanity/icons/Add'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CloseIcon} from '@sanity/icons/Close'
import {FilterIcon} from '@sanity/icons/Filter'
import {SearchIcon} from '@sanity/icons/Search'
import {Text, Flex, Box, Icon} from '@sanity/ui'
import {clsx} from 'clsx'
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
import {useClickOutsideEvent} from '../../../../ui-components/hooks/useClickOutsideEvent'
import {Popover} from '../../../../ui-components/popover/Popover'
import {TextInput} from '../../../../ui-components/textInput/TextInput'
import {toneClassName} from '../../../../ui-components/tones/tones'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../../i18n'
import {getVariantConditionIcon} from '../detail/variantConditionIcons'
import {type ConditionFacet} from '../util'
import {
  addFilterContent,
  addFilterDimensions,
  addFilterSearch,
  chipIcon,
  chipsMeasure,
  chipText,
  filterRule,
  filtersBarInline,
} from './VariantConditionFilters.css'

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

  useEffect(() => {
    if (open) searchInputRef.current?.focus()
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
    <Flex
      aria-label={t('overview.filter.add')}
      className={addFilterContent}
      flexDirection="column"
      id={contentId}
      onKeyDown={handleKeyDown}
      role="dialog"
    >
      <Box className={addFilterSearch} padding={2}>
        <TextInput
          aria-label={t('overview.filter.find-dimension')}
          icon={SearchIcon}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder={t('overview.filter.find-dimension')}
          ref={searchInputRef}
          value={query}
        />
      </Box>
      <Flex>
        {/* Left: dimensions — icon + label grouped left (flex-start); the highlighted row and the
            live value pane convey the drill, so no trailing chevron is needed. */}
        <Box className={addFilterDimensions}>
          <Flex padding={2} gap={1} flexDirection="column">
            {matchingFacets.length === 0 ? (
              <Box padding={3}>
                <Text muted size={1} as="div" trim={true}>
                  {t('overview.filter.no-dimensions')}
                </Text>
              </Box>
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
          </Flex>
        </Box>
        {/* Right: values of the selected dimension — a muted header names the dimension, then the
            values (text left, selected checkmark pinned right via space-between). */}
        <Box flexBasis="0%" flexGrow={1} flexShrink={1}>
          {activeFacet ? (
            <Flex
              aria-labelledby={`${contentId}-values`}
              flexDirection="column"
              gap={1}
              padding={2}
              role="group"
            >
              <Box paddingBottom={1} paddingTop={1} paddingX={2}>
                <Text
                  as="div"
                  id={`${contentId}-values`}
                  muted
                  size={0}
                  trim={true}
                  weight="medium"
                >
                  {facetLabel(activeFacet.key)}
                </Text>
              </Box>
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
            </Flex>
          ) : (
            <Flex alignItems="center" height="100%" justifyContent="center" padding={4}>
              <Text align="center" muted size={1} as="div" trim={true}>
                {t('overview.filter.pick-dimension-hint')}
              </Text>
            </Flex>
          )}
        </Box>
      </Flex>
    </Flex>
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
    <Box border className={toneClassName('primary')} flexShrink={0} padding={1} radius={2}>
      <Flex alignItems="center" gap={2}>
        <Box paddingLeft={1}>
          <Icon className={chipIcon} icon={ChipIcon} size={1} />
        </Box>
        {!iconOnly && (
          <Text className={chipText} muted size={1} as="div" trim={true}>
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
      </Flex>
    </Box>
  )

  // Collapsed chips are just an icon; the tooltip carries the dimension + value.
  return iconOnly ? (
    <Tooltip
      content={
        <Text size={1} as="div" trim={true}>
          {chip.title}
        </Text>
      }
      portal
    >
      <Box flexShrink={0}>{body}</Box>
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
    <Box
      flexBasis="0%"
      flexGrow={1}
      minWidth="0"
      overflow="hidden"
      position="relative"
      ref={containerRef}
    >
      <Flex alignItems="center" gap={2} flexWrap="nowrap">
        {chips.map((chip) => (
          <FilterChip
            chip={chip}
            iconOnly={collapsed}
            key={`${chip.key}:${chip.val}`}
            onRemove={() => onRemove(chip.key, chip.val)}
          />
        ))}
      </Flex>
      {/* Hidden, always-expanded copy — measured to decide whether the visible chips must collapse. */}
      <Flex aria-hidden className={chipsMeasure} flexWrap="nowrap" gap={2} ref={measureRef}>
        {chips.map((chip) => (
          <FilterChip
            chip={chip}
            iconOnly={false}
            key={`measure-${chip.key}:${chip.val}`}
            onRemove={NOOP}
          />
        ))}
      </Flex>
    </Box>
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
    <Box
      border
      className={clsx(toneClassName(), !hasActive && filtersBarInline)}
      padding={1}
      radius={2}
    >
      <Flex alignItems="center" gap={2} flexWrap="nowrap">
        <Icon icon={FilterIcon} muted size={1} marginRight={-1} />

        <Box flexShrink={0}>
          <AddFilterMenu facets={facets} onToggleValue={toggleValue} value={value} />
        </Box>

        {hasActive && (
          <>
            {/* Thin rule separating the add control from the active-value chips. */}
            <Box className={filterRule} />
            <ActiveChips chips={activeChips} onRemove={toggleValue} />
            <Box flexShrink={0}>
              <Button
                icon={CloseIcon}
                mode="bleed"
                onClick={() => onChange({})}
                text={t('overview.filter.clear-all')}
                tone="primary"
              />
            </Box>
          </>
        )}
      </Flex>
    </Box>
  )
}
