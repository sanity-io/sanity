// TOOLING BRANCH ONLY (multi-dimension prototype, not upstream). The ONE navbar control for the global perspective,
// decided 10 Dec (decision page https://claude.ai/artifact/MPqVuS2wNKoRGrd9ZgtXF5, "One cube, one button, one menu"):
//   - at rest: one button in a section tinted by the state, led by an outline cube, naming the address (or the preset);
//   - open: the Drafts | Published toggle, presets, then "Viewing as": one row per dimension, Release first, each
//     showing its value and opening its list in place (no flyout). A pick applies at once and the menu stays open.
// Releases are a dimension (spec v0.3): picking one sets the perspective to that release (a version layer). With a
// release picked, the toggle sets the base under it: Published drops Drafts from core's release stack through the
// existing excludedPerspectives param (RL2, found by Seven 11 Dec, checked on :3340). Presets are saved in this browser for now ("Just me"); studio-wide presets need storage.
// With variants off, GlobalPerspectiveNav keeps today's releases menu: the navbar is identical (W2.2).
// One menu, two scopes (LOCAL-CUBE-PLAN, 11 Dec): the menu reads and writes a CubeScope. The navbar passes the global
// scope (router sticky params); a document pane passes its own (pane params, see structure DocumentPerspectiveProvider),
// which adds "Follow global perspective" and shows as a circle in the document header.
import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {CloseIcon} from '@sanity/icons/Close'
import {SearchIcon} from '@sanity/icons/Search'
import {Box, Card, Flex, Text, TextInput} from '@sanity/ui'
import {Fragment, type ReactNode, useEffect, useMemo, useState} from 'react'
import {useRouter} from 'sanity/router'

import {Button} from '../../../../ui-components/button/Button'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {Popover} from '../../../../ui-components/popover/Popover'
import {useActiveReleases} from '../../../releases/store/useActiveReleases'
import {getReleaseIdFromReleaseDocumentId} from '../../../releases/util/getReleaseIdFromReleaseDocumentId'
import {getPublishDateFromRelease} from '../../../releases/util/util'
import {useWorkspace} from '../../../studio/workspace'
import {useAllVariants} from '../../../variants/store/useAllVariants'
import {type SystemVariant} from '../../../variants/types'
import {
  serializeVariantStickyParam,
  updateVariantSelection,
} from '../../../variants/util/variantSelection'
import {getVariantType} from '../../../variants/util/variantType'
import {useExcludedPerspective} from '../../useExcludedPerspective'
import {usePerspective} from '../../usePerspective'
import {useSetPerspective} from '../../useSetPerspective'
import {
  pairsOf,
  sameConditions,
  titleOf,
  useAppliedAddress,
  useColumns,
  useDocumentCounts,
} from '../variants/DimensionColumns'
import {useCubeValueDetails} from './CubeValueDetails'

/** The menu's words in one place. Tooling branch only: upstream these become locale strings. */
/** Day and month for a release row, e.g. "15 Jan". */
const releaseDate = new Intl.DateTimeFormat(undefined, {day: 'numeric', month: 'short'})

const WORDS = {
  tooltip: 'Global perspective',
  search: 'Search presets, releases and values',
  drafts: 'Drafts',
  published: 'Published',
  underRelease:
    'The base under this release: its versions on top of Drafts or on top of Published.',
  presets: 'Presets',
  savePreset: 'Save this as a preset',
  noPresets: 'No presets yet',
  viewingAs: 'Viewing as',
  release: 'Release',
  noRelease: 'No release',
  noDate: 'No date',
  any: 'Any',
  back: 'Viewing as',
  reset: 'Reset to Drafts',
  alone: 'No version with your other picks. Picking it starts a new address.',
  nothing: 'Nothing matches',
  paneTooltip: 'Perspective for this pane. It follows the global perspective.',
  paneTooltipLocal: 'This pane has its own perspective. The navbar keeps the global one.',
  follow: 'Follow global perspective',
  paneOnly: 'This pane only. The navbar keeps the global perspective.',
  differs: 'Differs',
}

/**
 * Where the cube reads and writes the address. `perspective` is the raw param: null is the default (Drafts), else
 * 'published' or a release id. `variant` is the raw variant sticky value. `excluded` is the release-stack exclusions.
 * @internal
 */
export interface CubeScope {
  kind: 'global' | 'pane'
  perspective: string | null
  variant: string | null
  excluded: string[]
  /**
   * Picks a base or a release; clears the exclusions, as core's setPerspective does. `keepBase` keeps them: switching
   * from one release to another keeps Drafts or Published under it.
   */
  setPerspective: (next: string | null, keepBase?: boolean) => void
  setVariant: (next: string | null) => void
  toggleExcludedDrafts: () => void
  apply: (next: {perspective: string | null; variant: string | null}) => void
  reset: () => void
  /** Pane only: true when the pane holds its own address. */
  local?: boolean
  /** Pane only: back to the global perspective. */
  follow?: () => void
}

type View = {kind: 'main'} | {kind: 'release'} | {kind: 'dimension'; key: string}

interface Preset {
  id: string
  name: string
  perspective: string | null
  variant: string | null
}

const presetKey = (workspace: string) => `variants-tooling:perspective-presets:${workspace}`

function readPresets(workspace: string): Preset[] {
  try {
    const raw = window.localStorage.getItem(presetKey(workspace))
    return raw ? (JSON.parse(raw) as Preset[]) : []
  } catch {
    return []
  }
}

function writePresets(workspace: string, presets: Preset[]) {
  try {
    window.localStorage.setItem(presetKey(workspace), JSON.stringify(presets))
  } catch {
    // Storage is optional: presets then last for this page view only.
  }
}

/** The outline cube that leads the global perspective (design studio C1 option D, F1 604:2656). */
function CubeIcon() {
  const edge = {stroke: 'currentColor', strokeLinejoin: 'round' as const, strokeWidth: 1.7}
  return (
    <svg aria-hidden="true" fill="none" height={17} viewBox="0 0 24 24" width={17}>
      <path d="M3.5 7.25 12 12v9.5l-8.5-4.75v-9.5Z" {...edge} />
      <path d="M12 12l8.5-4.75v9.5L12 21.5V12Z" {...edge} />
      <path d="M12 2.5 20.5 7.25 12 12 3.5 7.25 12 2.5Z" {...edge} />
    </svg>
  )
}

/** The filled cube: a pane with its own perspective (F2, "filled = local"). */
function CubeFilledIcon() {
  const edge = {stroke: 'currentColor', strokeLinejoin: 'round' as const, strokeWidth: 1.7}
  return (
    <svg aria-hidden="true" fill="none" height={17} viewBox="0 0 24 24" width={17}>
      <path
        d="M3.5 7.25 12 12v9.5l-8.5-4.75v-9.5Z"
        fill="currentColor"
        fillOpacity={0.55}
        {...edge}
      />
      <path d="M12 12l8.5-4.75v9.5L12 21.5V12Z" fill="currentColor" fillOpacity={0.3} {...edge} />
      <path d="M12 2.5 20.5 7.25 12 12 3.5 7.25 12 2.5Z" fill="currentColor" {...edge} />
    </svg>
  )
}

function BlankIcon() {
  return <span style={{display: 'inline-block', width: 17}} />
}

function Value(props: {children: ReactNode}) {
  return (
    <Text muted size={1}>
      {props.children}
    </Text>
  )
}

/** The global scope: router sticky params, written the way core writes them. */
function useGlobalCubeScope(): CubeScope {
  const router = useRouter()
  const setPerspective = useSetPerspective()
  const {excludedPerspectives, toggleExcludedPerspective} = useExcludedPerspective()
  const {selectedPerspectiveName} = usePerspective()
  const variant =
    typeof router.stickyParams.variant === 'string' && router.stickyParams.variant
      ? router.stickyParams.variant
      : null
  return {
    kind: 'global',
    perspective:
      selectedPerspectiveName && selectedPerspectiveName !== 'drafts'
        ? selectedPerspectiveName
        : null,
    variant,
    excluded: excludedPerspectives ?? [],
    setPerspective: (next, keepBase) =>
      keepBase && excludedPerspectives?.length
        ? router.navigate({
            stickyParams: {
              perspective: next ?? '',
              excludedPerspectives: excludedPerspectives.toString(),
            },
          })
        : setPerspective((next ?? 'drafts') as Parameters<typeof setPerspective>[0]),
    setVariant: (next) => router.navigate({stickyParams: {variant: next}}),
    toggleExcludedDrafts: () => toggleExcludedPerspective('drafts'),
    apply: (next) =>
      router.navigate({stickyParams: {perspective: next.perspective, variant: next.variant}}),
    reset: () =>
      router.navigate({
        stickyParams: {variant: null, perspective: null, excludedPerspectives: null},
      }),
  }
}

/** The navbar's one control for the global perspective. */
export function PerspectiveCube() {
  return <CubeControl scope={useGlobalCubeScope()} />
}

/**
 * The cube for any scope. The navbar renders a pill naming the address; a pane renders a circle (outline = follows,
 * filled = its own perspective, with a "Differs" tag).
 * @internal
 */
export function CubeControl({scope}: {scope: CubeScope}) {
  const workspace = useWorkspace()
  const selectedPerspectiveName = scope.perspective
  const setPerspective = (next: string | null, keepBase?: boolean) =>
    scope.setPerspective(next === 'drafts' ? null : next, keepBase)
  const isPerspectiveExcluded = (id: string) => scope.excluded.includes(id)
  const {data: releases} = useActiveReleases()
  const {byId} = useAllVariants()
  const {columns, carriers} = useColumns()
  const {chosen, titles} = useAppliedAddress(scope.variant)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<View>({kind: 'main'})
  const [query, setQuery] = useState('')
  const valueDetails = useCubeValueDetails()
  // A plugin can hide definition rows (the releases plugin hides the campaign definitions it owns). A column with no
  // visible value left is not drawn.
  const visibleColumns = useMemo(
    () =>
      columns
        .map((c) => ({
          ...c,
          definitions: c.definitions.filter((d) => !valueDetails?.(d._id)?.hidden),
        }))
        .filter((c) => c.definitions.length > 0),
    [columns, valueDetails],
  )
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  const [presets, setPresets] = useState<Preset[]>(() => readPresets(workspace.name))
  const counts = useDocumentCounts(open)

  const menuReleases = useMemo(
    () =>
      releases
        .filter((r) => ['asap', 'scheduled', 'undecided'].includes(r.metadata.releaseType))
        .map((r) => ({
          id: getReleaseIdFromReleaseDocumentId(r._id),
          title: r.metadata.title || 'Untitled release',
          // A release is a time plan: the row says when, never today's type words (asap, scheduled, undecided).
          date: getPublishDateFromRelease(r),
        })),
    [releases],
  )
  // A plugin (the releases tool) can name each release's type, e.g. Campaign or Bundle: rows are grouped under it,
  // in the order the types first appear. Rows with no type come first, with no heading.
  const releaseGroups = useMemo(() => {
    const groups = new Map<string | undefined, typeof menuReleases>([[undefined, []]])
    for (const r of menuReleases) {
      const group = valueDetails?.(r.id)?.group
      groups.set(group, [...(groups.get(group) ?? []), r])
    }
    return [...groups].filter(([, rows]) => rows.length > 0)
  }, [menuReleases, valueDetails])
  const pickedRelease = menuReleases.find((r) => r.id === selectedPerspectiveName)
  const state: 'drafts' | 'published' | 'release' = pickedRelease
    ? 'release'
    : selectedPerspectiveName === 'published'
      ? 'published'
      : 'drafts'

  const stickyPerspective = scope.perspective
  const stickyVariant = scope.variant
  const activePreset = presets.find(
    (p) => p.variant === stickyVariant && p.perspective === stickyPerspective && p.variant,
  )

  // Close on Escape and on a press outside the button and the panel (the panel is portalled: test by marker).
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onDown = (event: MouseEvent) => {
      const target = event.target as Element | null
      if (target?.closest?.('[data-cube-panel]') || anchor?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [anchor, open])

  // Picking: one sticky selection for the address (a single definition, or the `set` carrier of a combination).
  const targetFor = (address: Record<string, string>): SystemVariant | null | undefined => {
    const picked = Object.values(address).flatMap((id) => byId.get(id) ?? [])
    if (picked.length === 0) return null
    if (picked.length === 1) return picked[0]
    const union = picked.flatMap(pairsOf)
    return carriers.find((c) => sameConditions(pairsOf(c), union))
  }
  const goVariant = (target: SystemVariant | null) =>
    scope.setVariant(
      target
        ? serializeVariantStickyParam(
            updateVariantSelection([], getVariantType(target), target._id),
          )
        : null,
    )
  const pickValue = (columnKey: string, definition: SystemVariant | null) => {
    const next = {...chosen}
    if (!definition || next[columnKey] === definition._id) delete next[columnKey]
    else next[columnKey] = definition._id
    const combined = targetFor(next)
    goVariant(combined === undefined && definition ? definition : (combined ?? null))
    setView({kind: 'main'})
  }

  const savePreset = () => {
    const name = [pickedRelease?.title, ...titles].filter(Boolean).join(' · ') || WORDS.drafts
    const next = [
      ...presets.filter(
        (p) => !(p.variant === stickyVariant && p.perspective === stickyPerspective),
      ),
      {id: `${Date.now()}`, name, perspective: stickyPerspective, variant: stickyVariant},
    ]
    setPresets(next)
    writePresets(workspace.name, next)
  }
  const removePreset = (id: string) => {
    const next = presets.filter((p) => p.id !== id)
    setPresets(next)
    writePresets(workspace.name, next)
  }
  const applyPreset = (p: Preset) => scope.apply({perspective: p.perspective, variant: p.variant})

  // Under a release, the base is Drafts unless Drafts is excluded from core's release stack (RL2, Seven 11 Dec):
  // then Published shows through under the release's versions.
  const base: 'drafts' | 'published' =
    state === 'published' || (state === 'release' && isPerspectiveExcluded('drafts'))
      ? 'published'
      : 'drafts'
  const pickBase = (next: 'drafts' | 'published') => {
    if (state !== 'release') setPerspective(next)
    else if (next !== base) scope.toggleExcludedDrafts()
  }
  const stateLabel =
    state === 'release'
      ? `${pickedRelease?.title}${base === 'published' ? ` · ${WORDS.published}` : ''}`
      : state === 'published'
        ? WORDS.published
        : WORDS.drafts
  const label = activePreset ? activePreset.name : [stateLabel, ...titles].join(' · ')
  const tone = state === 'published' ? 'positive' : state === 'drafts' ? 'caution' : 'default'

  const q = query.trim().toLowerCase()
  const matches = (text: string) => !q || text.toLowerCase().includes(q)

  const valueRow = (columnKey: string, d: SystemVariant) => {
    const selected = chosen[columnKey] === d._id
    const next = {...chosen, [columnKey]: d._id}
    const combinable = selected || targetFor(next) !== undefined
    const count = counts.get(d._id)
    // A plugin (the localization tool) can add coverage text and plan locks per value.
    const extra = valueDetails?.(d._id)
    const locked = Boolean(extra?.locked) && !selected
    const right = extra?.detail ?? (count === undefined ? undefined : `${count}`)
    return (
      <MenuItem
        key={d._id}
        data-cube-value={d._id}
        data-cube-locked={locked ? '' : undefined}
        disabled={locked}
        icon={selected ? CheckmarkIcon : BlankIcon}
        iconRight={right === undefined ? undefined : <Value>{right}</Value>}
        onClick={() => pickValue(columnKey, d)}
        style={combinable && !locked ? undefined : {opacity: 0.55}}
        text={titleOf(d)}
        title={locked ? extra?.reason : combinable ? undefined : WORDS.alone}
      />
    )
  }

  const releaseRow = (r: (typeof menuReleases)[number]) => (
    <MenuItem
      key={r.id}
      data-cube-release={r.id}
      icon={pickedRelease?.id === r.id ? CheckmarkIcon : BlankIcon}
      iconRight={
        <Value>
          {valueDetails?.(r.id)?.detail ?? (r.date ? releaseDate.format(r.date) : WORDS.noDate)}
        </Value>
      }
      onClick={() => {
        // A release to another release keeps the base under it (Published stays Published).
        setPerspective(r.id, state === 'release')
        setView({kind: 'main'})
      }}
      text={r.title}
    />
  )

  let body: ReactNode
  if (q) {
    const hits: ReactNode[] = [
      ...presets
        .filter((p) => matches(p.name))
        .map((p) => (
          <MenuItem
            key={p.id}
            onClick={() => applyPreset(p)}
            text={p.name}
            iconRight={<Value>{WORDS.presets}</Value>}
          />
        )),
      ...menuReleases.filter((r) => matches(r.title)).map(releaseRow),
      ...visibleColumns.flatMap((c) =>
        c.definitions
          .filter((d) => matches(titleOf(d)) || matches(c.label))
          .map((d) => valueRow(c.key, d)),
      ),
    ]
    body = hits.length ? (
      hits
    ) : (
      <Box padding={3}>
        <Value>{WORDS.nothing}</Value>
      </Box>
    )
  } else if (view.kind === 'release') {
    body = (
      <>
        <MenuItem icon={ArrowLeftIcon} onClick={() => setView({kind: 'main'})} text={WORDS.back} />
        <MenuItem
          icon={pickedRelease ? BlankIcon : CheckmarkIcon}
          onClick={() => {
            setPerspective(base === 'published' ? 'published' : null)
            setView({kind: 'main'})
          }}
          text={WORDS.noRelease}
        />
        {releaseGroups.map(([group, rows]) => (
          <Fragment key={group ?? '-'}>
            {group ? (
              <Box paddingX={3} paddingTop={3} paddingBottom={1}>
                <Text muted size={1} weight="medium">
                  {group}
                </Text>
              </Box>
            ) : null}
            {rows.map(releaseRow)}
          </Fragment>
        ))}
      </>
    )
  } else if (view.kind === 'dimension') {
    const column = visibleColumns.find((c) => c.key === view.key)
    body = column ? (
      <>
        <MenuItem icon={ArrowLeftIcon} onClick={() => setView({kind: 'main'})} text={WORDS.back} />
        <MenuItem
          icon={chosen[column.key] ? BlankIcon : CheckmarkIcon}
          onClick={() => pickValue(column.key, null)}
          text={`${WORDS.any} ${column.label.toLowerCase()}`}
        />
        {column.definitions.map((d) => valueRow(column.key, d))}
      </>
    ) : null
  } else {
    body = (
      <>
        {scope.kind === 'pane' ? (
          <MenuItem
            data-cube-follow
            icon={scope.local ? BlankIcon : CheckmarkIcon}
            onClick={() => {
              scope.follow?.()
              setOpen(false)
            }}
            text={WORDS.follow}
          />
        ) : null}
        <Box paddingX={2} paddingY={1}>
          <Flex gap={1}>
            <Button
              data-cube-state="drafts"
              mode={base === 'drafts' ? 'default' : 'bleed'}
              onClick={() => pickBase('drafts')}
              text={WORDS.drafts}
              tone={base === 'drafts' ? 'caution' : 'default'}
              width="fill"
            />
            <Button
              data-cube-state="published"
              mode={base === 'published' ? 'default' : 'bleed'}
              onClick={() => pickBase('published')}
              text={WORDS.published}
              tone={base === 'published' ? 'positive' : 'default'}
              width="fill"
            />
          </Flex>
          {state === 'release' ? (
            <Box paddingTop={2}>
              <Text muted size={0}>
                {WORDS.underRelease}
              </Text>
            </Box>
          ) : null}
        </Box>
        <Box paddingX={3} paddingTop={3} paddingBottom={1}>
          <Text muted size={1} weight="medium">
            {WORDS.presets}
          </Text>
        </Box>
        {presets.map((p) => (
          <MenuItem
            key={p.id}
            data-cube-preset={p.id}
            icon={activePreset?.id === p.id ? CheckmarkIcon : BlankIcon}
            iconRight={
              <span
                onClick={(event) => {
                  event.stopPropagation()
                  removePreset(p.id)
                }}
                role="presentation"
                style={{display: 'inline-flex'}}
              >
                <CloseIcon />
              </span>
            }
            onClick={() => applyPreset(p)}
            text={p.name}
          />
        ))}
        <MenuItem
          data-cube-save-preset
          disabled={!stickyVariant && !pickedRelease}
          icon={BlankIcon}
          onClick={savePreset}
          text={
            presets.length || stickyVariant || pickedRelease ? WORDS.savePreset : WORDS.noPresets
          }
        />
        <Box paddingX={3} paddingTop={3} paddingBottom={1}>
          <Text muted size={1} weight="medium">
            {WORDS.viewingAs}
          </Text>
        </Box>
        <MenuItem
          data-cube-row="release"
          iconRight={
            <Flex align="center" gap={2}>
              <Value>{pickedRelease?.title ?? WORDS.noRelease}</Value>
              <ChevronRightIcon />
            </Flex>
          }
          onClick={() => setView({kind: 'release'})}
          text={WORDS.release}
        />
        {visibleColumns.map((c) => (
          <MenuItem
            key={c.key}
            data-cube-row={c.key}
            iconRight={
              <Flex align="center" gap={2}>
                <Value>
                  {chosen[c.key] ? titleOf(byId.get(chosen[c.key]) as SystemVariant) : WORDS.any}
                </Value>
                <ChevronRightIcon />
              </Flex>
            }
            onClick={() => setView({kind: 'dimension', key: c.key})}
            text={c.label}
          />
        ))}
        {stickyVariant || state !== 'drafts' ? (
          <MenuItem data-cube-reset onClick={scope.reset} text={WORDS.reset} />
        ) : null}
        {scope.kind === 'pane' ? (
          <Box paddingX={3} paddingY={2}>
            <Text muted size={0}>
              {WORDS.paneOnly}
            </Text>
          </Box>
        ) : null}
      </>
    )
  }

  const panel = (
    <Card data-cube-panel data-cube-scope={scope.kind} radius={3} style={{width: 320}}>
      <Box padding={2}>
        <TextInput
          autoFocus
          fontSize={1}
          icon={SearchIcon}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder={WORDS.search}
          value={query}
        />
      </Box>
      <Box style={{maxHeight: 'min(640px, 70vh)', overflowY: 'auto'}}>
        <Menu padding={1}>{body}</Menu>
      </Box>
    </Card>
  )

  const toggleOpen = () => {
    if (!open) {
      setView({kind: 'main'})
      setQuery('')
    }
    setOpen(!open)
  }

  if (scope.kind === 'pane') {
    return (
      <Popover
        content={panel}
        open={open}
        placement="bottom-start"
        portal
        referenceElement={anchor}
      >
        <Flex align="center" gap={1}>
          <Card
            data-cube-section
            radius="full"
            style={{display: 'inline-flex'}}
            tone={scope.local ? 'primary' : 'default'}
          >
            <Button
              ref={setAnchor}
              data-testid="pane-perspective-cube"
              data-cube-local={scope.local ? 'true' : 'false'}
              icon={scope.local ? CubeFilledIcon : CubeIcon}
              mode={scope.local ? 'default' : 'bleed'}
              onClick={toggleOpen}
              radius="full"
              selected={open}
              text={scope.local ? label : undefined}
              tone={scope.local ? 'primary' : 'default'}
              tooltipProps={{content: scope.local ? WORDS.paneTooltipLocal : WORDS.paneTooltip}}
            />
          </Card>
          {scope.local ? (
            <Text muted size={0} weight="medium">
              {WORDS.differs}
            </Text>
          ) : null}
        </Flex>
      </Popover>
    )
  }

  return (
    <Popover content={panel} open={open} placement="bottom-end" portal referenceElement={anchor}>
      <Card data-cube-section radius="full" style={{display: 'inline-flex'}} tone={tone}>
        <Button
          ref={setAnchor}
          data-testid="perspective-cube"
          icon={CubeIcon}
          iconRight={ChevronDownIcon}
          mode="bleed"
          onClick={toggleOpen}
          radius="full"
          selected={open}
          text={label}
          tooltipProps={{content: WORDS.tooltip}}
        />
      </Card>
    </Popover>
  )
}
