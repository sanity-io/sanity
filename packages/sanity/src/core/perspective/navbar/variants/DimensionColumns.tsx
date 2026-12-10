// TOOLING BRANCH ONLY (multi-dimension prototype, not upstream). The dimension columns of the ONE perspective menu: the
// releases menu keeps its Version column (search, Published, Drafts, releases, actions) and these columns sit beside
// it, one per dimension (variant type), as the same Menu rows (Faheem, 10 Dec: one menu, the studio's own language).
// Address = Version × one value per dimension (Figma Content Variants TbGkX3, T1 Presets 1 · Model 1379:4544).
// Columns ported from the compose mega menu (1194:37074) and the handoff studio's c1/Picker.tsx.
//
// The address is stored the way Content Lake stores a version: ONE definition. A single pick is its definition. Two or
// more picks are the carrier definition whose conditions are exactly the union (metadata.type 'set', or an older
// permutation with the same conditions). Document editing reads the first sticky selection (getDefaultVariant), so the
// pane opens exactly that version with no change. A pick applies at once (no Apply). A value that has no carrier with
// the other picks is dimmed, and picking it drops the other picks: the address resets to that value alone. Presets are
// not built (no storage; Figma Presets 4, open).
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {Box, Card, Flex, Text} from '@sanity/ui'
import {useEffect, useMemo, useState} from 'react'
import {useRouter} from 'sanity/router'

import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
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

export const SET_TYPE = 'set'

/** Keeps titles aligned in a column whether a row is picked or not. */
function BlankIcon() {
  return <span style={{display: 'inline-block', width: 17}} />
}

/** The menu's words in one place. Tooling branch only: upstream these become locale strings. */
const WORDS = {
  /** A value with no version together with the other picks: picking it starts a new address. */
  alone: 'No version with your other picks. Picking it starts a new address.',
}

type Pairs = [string, string][]

export const pairsOf = (v: SystemVariant): Pairs =>
  Array.isArray(v.conditions)
    ? v.conditions.map((c) => [c.name, c.value] as [string, string])
    : Object.entries(v.conditions ?? {}).map(([k, val]) => [k, String(val)] as [string, string])

export const sameConditions = (a: Pairs, b: Pairs) =>
  a.length === b.length && a.every(([k, v]) => b.some(([k2, v2]) => k === k2 && v === v2))

export interface Column {
  key: string
  label: string
  definitions: SystemVariant[]
}

/** Documents (base groups) per definition, from the version documents in the dataset. */
export function useDocumentCounts(open: boolean): Map<string, number> {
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
export function useColumns(): {columns: Column[]; carriers: SystemVariant[]; loading: boolean} {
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

export const titleOf = (v: SystemVariant) =>
  v.metadata?.title ?? v._id.replace(/^_\.variants\./, '')

/** The address applied now, read back from the one sticky selection, per dimension. */
export function useAppliedAddress(variantParam?: string | null): {
  chosen: Record<string, string>
  titles: string[]
} {
  const router = useRouter()
  const {byId} = useAllVariants()
  const {columns} = useColumns()
  return useMemo(() => {
    // A scope may pass its own address (a pane's local variant); without one, the global sticky param.
    const sticky =
      typeof router.stickyParams.variant === 'string' ? router.stickyParams.variant : undefined
    const param = variantParam === undefined ? sticky : (variantParam ?? undefined)
    const first = parseVariantStickyParam(param)[0]
    const variant = first ? byId.get(`_.variants.${first.name}`) : undefined
    const chosen: Record<string, string> = {}
    const titles: string[] = []
    if (!variant) return {chosen, titles}
    const own = pairsOf(variant)
    for (const column of columns) {
      const match = column.definitions.find((d) =>
        pairsOf(d).every(([k, v]) => own.some(([k2, v2]) => k === k2 && v === v2)),
      )
      if (match) {
        chosen[column.key] = match._id
        titles.push(titleOf(match))
      }
    }
    return {chosen, titles}
  }, [byId, columns, router.stickyParams.variant, variantParam])
}

/**
 * One column per dimension, beside the Version column. A pick applies at once, as picking a release does. The
 * address is stored as ONE selection: a single value is its definition, several values are the `set` definition with
 * exactly their conditions. A value that has no version together with the other picks starts a new address on its
 * own, and its row says so.
 */
export function DimensionColumns(props: {filterQuery: string}) {
  const router = useRouter()
  const {byId} = useAllVariants()
  const {columns, carriers} = useColumns()
  const {chosen} = useAppliedAddress()
  const counts = useDocumentCounts(true)

  const targetFor = (address: Record<string, string>): SystemVariant | null | undefined => {
    const picked = Object.values(address).flatMap((id) => byId.get(id) ?? [])
    if (picked.length === 0) return null
    if (picked.length === 1) return picked[0]
    const union = picked.flatMap(pairsOf)
    return carriers.find((c) => sameConditions(pairsOf(c), union))
  }
  const go = (target: SystemVariant | null) =>
    router.navigate({
      stickyParams: {
        variant: target
          ? serializeVariantStickyParam(
              updateVariantSelection([], getVariantType(target), target._id),
            )
          : null,
      },
    })

  const q = props.filterQuery.trim().toLowerCase()
  const visible = (v: SystemVariant) =>
    !q ||
    titleOf(v).toLowerCase().includes(q) ||
    pairsOf(v).some(([k, val]) => `${k} ${val}`.toLowerCase().includes(q))

  if (columns.length === 0) return null

  return (
    <Flex data-compose-columns style={{minWidth: 0}}>
      {columns.map((column) => (
        <Card
          key={column.key}
          borderLeft
          data-compose-column={column.key}
          style={{width: 200, flexShrink: 0, display: 'flex', flexDirection: 'column'}}
        >
          <Box paddingX={3} paddingTop={3} paddingBottom={2}>
            <Text muted size={1} weight="medium">
              {column.label}
            </Text>
          </Box>
          <Box padding={1} style={{overflowY: 'auto', maxHeight: 'min(640px, 70vh)'}}>
            {column.definitions.filter(visible).map((d) => {
              const selected = chosen[column.key] === d._id
              const next = {...chosen}
              if (selected) delete next[column.key]
              else next[column.key] = d._id
              const combined = targetFor(next)
              const count = counts.get(d._id)
              return (
                <MenuItem
                  key={d._id}
                  data-compose-value={d._id}
                  // A value with no version alongside the other picks is dimmed; picking it starts a new address.
                  style={combined === undefined && !selected ? {opacity: 0.55} : undefined}
                  title={combined === undefined ? WORDS.alone : undefined}
                  icon={selected ? CheckmarkIcon : BlankIcon}
                  iconRight={
                    count === undefined ? undefined : (
                      <Text muted size={0}>
                        {`${count}`}
                      </Text>
                    )
                  }
                  onClick={() => go(combined === undefined ? d : combined)}
                  // A tick marks a dimension pick. No pressed or selected state: the menu focuses a selected row when it
                  // opens, and that highlight belongs to the version row, as before.
                  data-picked={selected ? '' : undefined}
                  text={titleOf(d)}
                />
              )
            })}
          </Box>
        </Card>
      ))}
    </Flex>
  )
}
