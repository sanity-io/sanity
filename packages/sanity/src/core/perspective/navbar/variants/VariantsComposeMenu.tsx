// TOOLING BRANCH ONLY (multi-dimension prototype, not upstream). The "Compose a perspective" mega menu: one column per
// dimension (variant type), a value per column, the address in the footer, Apply. It replaces the single variant
// dropdown. Design: Figma Content Variants (TbGkX3) 1194:37074 and G1/G2 1194:46035. The column form is ported from
// the handoff studio's c1/Picker.tsx (columns for 2 to 4 dimensions).
//
// The address is stored the way Content Lake stores a version: ONE definition. A single pick is its definition. Two or
// more picks are the carrier definition whose conditions are exactly the union (metadata.type 'set', or an older
// permutation with the same conditions). Document editing reads the first sticky selection (getDefaultVariant), so the
// pane opens exactly that version with no change. When no carrier exists for a combination, Apply is off and the
// footer says so. "Save as preset" is inert: presets have no storage yet (Figma Presets 4, open).
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CloseIcon} from '@sanity/icons/Close'
import {SearchIcon} from '@sanity/icons/Search'
import {Badge, Box, Card, Flex, Text, TextInput} from '@sanity/ui'
import {useEffect, useMemo, useState} from 'react'
import {useRouter} from 'sanity/router'

import {Button} from '../../../../ui-components/button/Button'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {Popover} from '../../../../ui-components/popover/Popover'
import {useClient} from '../../../hooks/useClient'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../studioClient'
import {useVariantTypes} from '../../../variants/hooks/useVariantConditions'
import {useAllVariants} from '../../../variants/store/useAllVariants'
import {type SystemVariant} from '../../../variants/types'
import {
  parseVariantStickyParam,
  serializeVariantStickyParam,
  updateVariantSelection,
} from '../../../variants/util/variantSelection'
import {getVariantType} from '../../../variants/util/variantType'

const SET_TYPE = 'set'

/** Keeps titles aligned in a column whether a row is picked or not. */
function BlankIcon() {
  return <span style={{display: 'inline-block', width: 25}} />
}

/** The menu's words in one place. Tooling branch only: upstream these become locale strings. */
const WORDS = {
  title: 'Compose a perspective',
  close: 'Esc to close',
  search: 'Search all dimensions and values',
  none: 'Pick one value per column. Nothing picked is Default.',
  noVersion: 'No version combines these yet',
  clear: 'Clear',
  preset: 'Save as preset',
  presetWhy: 'Needs storage: a saved combination has nowhere to live yet.',
  apply: 'Apply',
  default: 'Default',
}
const VISIBLE_ROWS = 8

type Pairs = [string, string][]

const pairsOf = (v: SystemVariant): Pairs =>
  Array.isArray(v.conditions)
    ? v.conditions.map((c) => [c.name, c.value] as [string, string])
    : Object.entries(v.conditions ?? {}).map(([k, val]) => [k, String(val)] as [string, string])

const sameConditions = (a: Pairs, b: Pairs) =>
  a.length === b.length && a.every(([k, v]) => b.some(([k2, v2]) => k === k2 && v === v2))

interface Column {
  key: string
  label: string
  definitions: SystemVariant[]
}

/** Documents (base groups) per definition, from the version documents in the dataset. */
function useDocumentCounts(open: boolean): Map<string, number> {
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const [counts, setCounts] = useState(new Map<string, number>())
  useEffect(() => {
    if (!open) return undefined
    let cancelled = false
    client
      .fetch<{def?: string; group?: string}[]>(
        `*[defined(_system.variant) || defined(_system.variants)]{
          "def": coalesce(_system.variants[0]._ref, _system.variant._ref), "group": _system.group._ref}`,
        {},
        {perspective: 'raw'},
      )
      .then((rows) => {
        if (cancelled) return
        const groups = new Map<string, Set<string>>()
        for (const row of rows) {
          if (!row.def || !row.group) continue
          const set = groups.get(row.def) ?? new Set<string>()
          set.add(row.group)
          groups.set(row.def, set)
        }
        setCounts(new Map([...groups].map(([id, set]) => [id, set.size])))
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [client, open])
  return counts
}

/**
 * The columns: one per configured type, holding the definitions of that type. A definition with a stored
 * `metadata.type` goes to that type; an untyped one goes to the type that owns all its condition keys. A carrier
 * (type `set`, or keys from several types) is in no column: it is what a combination resolves to.
 */
function useColumns(): {columns: Column[]; carriers: SystemVariant[]; loading: boolean} {
  const types = useVariantTypes()
  const {data: variants, loading} = useAllVariants()
  return useMemo(() => {
    if (types.status !== 'ready') return {columns: [], carriers: [], loading: true}
    const keysOf = new Map(
      types.types.map((t) => [
        t.key,
        new Set(
          t.conditions.mode === 'mapped' && t.conditions.status === 'ready'
            ? t.conditions.definitions.map((d) => d.name)
            : [],
        ),
      ]),
    )
    const columns: Column[] = types.types.map((t) => ({
      key: t.key,
      label: t.label,
      definitions: [],
    }))
    const carriers: SystemVariant[] = []
    for (const v of variants) {
      const stored = getVariantType(v)
      if (stored === SET_TYPE) {
        carriers.push(v)
        continue
      }
      const explicit = columns.find((c) => c.key === stored)
      const names = pairsOf(v).map(([k]) => k)
      const owner =
        explicit ??
        columns.find((c) => names.length > 0 && names.every((n) => keysOf.get(c.key)?.has(n)))
      if (owner) owner.definitions.push(v)
      else if (names.length > 1) carriers.push(v)
    }
    for (const c of columns)
      c.definitions.sort((a, b) =>
        (a.metadata?.title ?? a._id).localeCompare(b.metadata?.title ?? b._id),
      )
    return {columns: columns.filter((c) => c.definitions.length > 0), carriers, loading}
  }, [types, variants, loading])
}

const titleOf = (v: SystemVariant) => v.metadata?.title ?? v._id.replace(/^_\.variants\./, '')

/** The tooling branch's navbar control: "Default" or the applied address, opening the compose panel. */
export function VariantsComposeMenu() {
  const router = useRouter()
  const {byId} = useAllVariants()
  const {columns, carriers} = useColumns()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const counts = useDocumentCounts(open)
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  // Close on Escape and on a press outside the button and the panel.
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onDown = (event: MouseEvent) => {
      const target = event.target as Element | null
      // The panel is portalled, so test by marker; portalled menus inside it carry it too.
      if (target?.closest?.('[data-compose-panel]') || anchor?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [anchor, open])

  // The applied address, read back from the one sticky selection: a single definition, or a carrier split into the
  // column definitions whose conditions it holds.
  const applied = useMemo(() => {
    const param =
      typeof router.stickyParams.variant === 'string' ? router.stickyParams.variant : undefined
    const first = parseVariantStickyParam(param)[0]
    const variant = first ? byId.get(`_.variants.${first.name}`) : undefined
    const chosen: Record<string, string> = {}
    if (!variant) return chosen
    const own = pairsOf(variant)
    for (const column of columns) {
      const match = column.definitions.find((d) =>
        pairsOf(d).every(([k, v]) => own.some(([k2, v2]) => k === k2 && v === v2)),
      )
      if (match) chosen[column.key] = match._id
    }
    return chosen
  }, [byId, columns, router.stickyParams.variant])

  const [draft, setDraft] = useState<Record<string, string>>(applied)
  const toggle = () => {
    if (!open) setDraft(applied)
    setOpen(!open)
  }

  const picked = columns.flatMap((c) =>
    draft[c.key] ? [byId.get(draft[c.key])].filter((v): v is SystemVariant => !!v) : [],
  )
  const target: SystemVariant | undefined | null = useMemo(() => {
    if (picked.length === 0) return null // Default
    if (picked.length === 1) return picked[0]
    const union = picked.flatMap(pairsOf)
    return carriers.find((c) => sameConditions(pairsOf(c), union))
  }, [carriers, picked])

  const apply = () => {
    const variant =
      target === null
        ? ''
        : target
          ? serializeVariantStickyParam(
              updateVariantSelection([], getVariantType(target), target._id),
            )
          : undefined
    if (variant === undefined) return
    router.navigate({stickyParams: {variant: variant || null}})
    setOpen(false)
  }

  const appliedTitles = columns.flatMap((c) =>
    applied[c.key] ? [titleOf(byId.get(applied[c.key]) as SystemVariant)] : [],
  )
  const q = query.trim().toLowerCase()
  const visible = (v: SystemVariant) =>
    !q ||
    titleOf(v).toLowerCase().includes(q) ||
    pairsOf(v).some(([k, val]) => `${k} ${val}`.toLowerCase().includes(q))

  if (columns.length === 0) return null

  const panel = (
    <Card
      data-compose-panel
      radius={3}
      style={{width: Math.min(columns.length, 4) * 220 + 48, maxWidth: '90vw'}}
    >
      <Flex direction="column" gap={4} padding={4}>
        <Flex align="center" justify="space-between">
          <Text size={1} weight="semibold">
            {WORDS.title}
          </Text>
          <Text muted size={0}>
            {WORDS.close}
          </Text>
        </Flex>
        <TextInput
          autoFocus
          fontSize={1}
          icon={SearchIcon}
          onChange={(e) => setQuery(e.currentTarget.value)}
          placeholder={WORDS.search}
          value={query}
        />
        <div
          style={{
            display: 'grid',
            gap: 12,
            gridTemplateColumns: `repeat(${Math.min(columns.length, 4)}, minmax(0, 1fr))`,
          }}
        >
          {columns.map((column) => (
            <Card key={column.key} border radius={2} padding={2} data-compose-column={column.key}>
              <Box paddingX={2} paddingY={2}>
                <Text muted size={1} weight="medium">
                  {column.label}
                </Text>
              </Box>
              <Box style={{maxHeight: VISIBLE_ROWS * 33, overflowY: 'auto'}}>
                <Menu>
                  {column.definitions.filter(visible).map((d) => {
                    const selected = draft[column.key] === d._id
                    const count = counts.get(d._id)
                    return (
                      <MenuItem
                        key={d._id}
                        data-compose-value={d._id}
                        icon={selected ? CheckmarkIcon : BlankIcon}
                        iconRight={
                          count === undefined ? undefined : (
                            <Text muted size={0}>
                              {`${count} doc${count === 1 ? '' : 's'}`}
                            </Text>
                          )
                        }
                        onClick={() =>
                          setDraft((prev) => {
                            const next = {...prev}
                            if (selected) delete next[column.key]
                            else next[column.key] = d._id
                            return next
                          })
                        }
                        pressed={selected}
                        selected={selected}
                        text={titleOf(d)}
                      />
                    )
                  })}
                </Menu>
              </Box>
            </Card>
          ))}
        </div>
        <Card borderTop paddingTop={3}>
          <Flex align="center" gap={3} justify="space-between" wrap="wrap">
            <Flex align="center" gap={2} wrap="wrap" style={{minWidth: 0, flex: 1}}>
              {picked.length === 0 ? (
                <Text muted size={1}>
                  {WORDS.none}
                </Text>
              ) : (
                <>
                  {columns.map((column) =>
                    draft[column.key] ? (
                      <Badge
                        key={column.key}
                        data-compose-chip={column.key}
                        fontSize={1}
                        padding={2}
                      >
                        {column.label}: {titleOf(byId.get(draft[column.key]) as SystemVariant)}
                      </Badge>
                    ) : null,
                  )}
                  <Text muted size={1}>
                    {target === undefined
                      ? WORDS.noVersion
                      : `→ ${counts.get(target?._id ?? '') ?? 0} documents with this combination`}
                  </Text>
                </>
              )}
            </Flex>
            <Flex gap={2}>
              {picked.length > 0 && (
                <Button
                  icon={CloseIcon}
                  mode="bleed"
                  onClick={() => setDraft({})}
                  text={WORDS.clear}
                />
              )}
              <Button
                disabled
                mode="ghost"
                text={WORDS.preset}
                tooltipProps={{content: WORDS.presetWhy}}
              />
              <Button
                data-compose-apply
                disabled={target === undefined}
                onClick={apply}
                text={WORDS.apply}
                tone="primary"
              />
            </Flex>
          </Flex>
        </Card>
      </Flex>
    </Card>
  )

  return (
    <Popover content={panel} open={open} placement="bottom-end" portal referenceElement={anchor}>
      <Button
        ref={setAnchor}
        data-testid="variants-compose-button"
        iconRight={ChevronDownIcon}
        mode="ghost"
        onClick={toggle}
        selected={open}
        text={appliedTitles.length ? appliedTitles.join(' · ') : WORDS.default}
        tone={appliedTitles.length ? 'primary' : 'default'}
      />
    </Popover>
  )
}
