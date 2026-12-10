// DS-FLI Variation inside a field: one block or list item is the unit of sync, by its `_key`.
// A variant can change one block of Body and keep following the base in the others.
//  A · One block: marks on the block itself inside the editor (form.components.block), as drawn.
//  B · Block outline: the editor untouched; an outline of every item under the field.
//  C · Side by side: the base and this variant item by item, in two columns.
// States come from itemStates() in contract.ts; records live in mockLake.ts as item paths.

import {Badge, Box, Button, Card, Flex, Stack, Text} from '@sanity/ui'
import {createContext, use, useEffect} from 'react'
import {
  type BlockProps,
  type FieldProps,
  insert,
  type PatchEvent,
  set,
  unset,
  useCurrentUser,
  useFormValue,
} from 'sanity'

import {type Choice} from '../../kit/options/selection'
import {
  isKeyedArray,
  isOwnItem,
  ITEM_STATE_WORDS,
  type ItemRow,
  type ItemState,
  itemPath,
  itemStates,
  ruleFor,
} from './contract'
import * as lake from './mockLake'
import {type SyncSet, type VariantDoc} from './useSyncSet'

const BASE_NAME = 'Default'
const TWO = {display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12} as const

const TONE: Record<
  ItemState,
  'default' | 'primary' | 'caution' | 'critical' | 'positive' | 'suggest'
> = {
  synced: 'default',
  changed: 'suggest',
  locked: 'default',
  needsValue: 'caution',
  baseChanged: 'caution',
  syncsOnPublish: 'primary',
  emptyOnPurpose: 'suggest',
  conflict: 'critical',
  resynced: 'positive',
  behind: 'primary',
  onlyHere: 'suggest',
  newInBase: 'primary',
}
const BAR: Partial<Record<ItemState, string>> = {
  changed: 'var(--card-badge-suggest-dot-color)',
  onlyHere: 'var(--card-badge-suggest-dot-color)',
  baseChanged: 'var(--card-badge-caution-dot-color)',
  conflict: 'var(--card-badge-critical-dot-color)',
  resynced: 'var(--card-badge-positive-dot-color)',
}

/** An item in a few words: a block's text, an object's title or first string. */
export function itemText(item: unknown): string {
  if (!item || typeof item !== 'object') return 'Empty'
  const v = item as Record<string, unknown>
  const text = Array.isArray(v.children)
    ? (v.children as {text?: string}[]).map((c) => c.text ?? '').join('')
    : typeof v.title === 'string'
      ? v.title
      : (Object.values(v).find((x) => typeof x === 'string' && !String(x).startsWith('_')) as
          | string
          | undefined)
  const t = (text ?? '').trim()
  if (!t) return 'Empty'
  return t.length > 90 ? `${t.slice(0, 90)}…` : t
}

interface ItemActions {
  reset: (row: ItemRow) => void
  keepMine: (row: ItemRow) => void
  addHere: (row: ItemRow) => void
  remove: (row: ItemRow) => void
}

/** What option A's block renderer needs from the field around it. */
const ItemContext = createContext<{
  rows: Map<string, ItemRow>
  act: ItemActions
  variantTitle: string
} | null>(null)

/** Does this field sync per item in this variant? Keyed arrays only, and only under the Sync rule. */
export function syncsPerItem(syncSet: SyncSet, variant: VariantDoc, name: string, value: unknown) {
  const rule = ruleFor(lake.baseData(syncSet.baseId).policy, name, variant.dimensions, variant.id)
  return rule === 'sync' && (isKeyedArray(value) || isKeyedArray(syncSet.basePublished?.[name]))
}

/** The item rows of one field in one variant, with an old whole-field record read per item. */
export function rowsOf(syncSet: SyncSet, variant: VariantDoc, name: string, value: unknown) {
  return itemStates({
    field: name,
    rule: 'sync',
    basePublished: syncSet.basePublished?.[name],
    baseCurrent: (syncSet.baseDraft ?? syncSet.basePublished)?.[name],
    variantValue: value,
    unsyncedOf: (p) => lake.unsyncedOf(variant.id, p),
    legacyWhole: Boolean(lake.unsyncedOf(variant.id, name)) || !lake.variantData(variant.id),
    resyncedAtOf: (p) => lake.resyncedAtOf(variant.id, p),
  })
}

export function InVariantItems(
  props: FieldProps & {name: string; set: SyncSet; variant: VariantDoc; option: Choice},
) {
  const {name, set: syncSet, variant, option} = props
  const user = useCurrentUser()
  const userId = user?.id ?? 'unknown'
  const value = useFormValue([name])
  const baseItems = syncSet.basePublished?.[name]
  const baseRev = syncSet.basePublished?._rev ?? 'unpublished'
  const rows = rowsOf(syncSet, variant, name, value)

  // A field recorded as a whole before item sync becomes one record per changed item.
  const whole = Boolean(lake.unsyncedOf(variant.id, name))
  useEffect(() => {
    if (whole && isKeyedArray(baseItems) && isKeyedArray(value))
      lake.splitIntoItems(variant.id, name, baseRev, baseItems, value)
  }, [whole, baseItems, value, variant.id, name, baseRev])

  // Editing unsyncs, per item: an item that now differs from the base's gets its record.
  // A form still loading has no revision yet, and its empty values are not edits.
  const loaded = typeof useFormValue(['_rev']) === 'string'
  const known = loaded && Boolean(lake.variantData(variant.id))
  // A block that still equals the base's block at the last sync is not an edit: the base moved.
  const snapshot = lake.syncedBaseValue(syncSet.baseId, name)
  const snapItems = new Map(
    (isKeyedArray(snapshot?.value) ? snapshot.value : []).map((b) => [b._key, b]),
  )
  const toRecord = rows.filter(
    (r) =>
      known &&
      !whole &&
      r.baseValue !== undefined &&
      r.value !== undefined &&
      JSON.stringify(r.value) !== JSON.stringify(r.baseValue) &&
      (!snapshot || JSON.stringify(r.value) !== JSON.stringify(snapItems.get(r.key))) &&
      !lake.unsyncedOf(variant.id, itemPath(name, r.key)),
  )
  const recordKey = toRecord.map((r) => r.key).join(',')
  useEffect(() => {
    if (!recordKey || !isKeyedArray(baseItems)) return
    for (const key of recordKey.split(','))
      lake.recordWrite({
        variantId: variant.id,
        path: itemPath(name, key),
        baseRev,
        baseValue: baseItems.find((b) => b._key === key),
        userId,
      })
  }, [recordKey, baseItems, variant.id, name, baseRev, userId])

  const onChange =
    'inputProps' in props ? (props.inputProps.onChange as (p: PatchEvent | unknown) => void) : null
  const baseOrder = isKeyedArray(baseItems) ? baseItems.map((b) => b._key) : []
  const act: ItemActions = {
    reset: (row) => {
      onChange?.(set(row.baseValue, [{_key: row.key}]))
      lake.resync(variant.id, [itemPath(name, row.key)])
    },
    keepMine: (row) =>
      lake.acknowledgeBase(variant.id, itemPath(name, row.key), baseRev, row.baseValue),
    addHere: (row) => {
      // Put it where the base has it: after the nearest earlier base item the variant also has.
      const present = new Set(rows.filter((r) => r.value !== undefined).map((r) => r.key))
      const before = baseOrder.slice(0, baseOrder.indexOf(row.key)).reverse()
      const anchor = before.find((k) => present.has(k))
      const first = rows.find((r) => r.value !== undefined)
      if (anchor) onChange?.(insert([row.baseValue], 'after', [{_key: anchor}]))
      else if (first) onChange?.(insert([row.baseValue], 'before', [{_key: first.key}]))
      else onChange?.(set([row.baseValue]))
      lake.resync(variant.id, [itemPath(name, row.key)])
    },
    remove: (row) => {
      onChange?.(unset([{_key: row.key}]))
      lake.resync(variant.id, [itemPath(name, row.key)])
    },
  }

  const present = rows.filter((r) => r.value !== undefined)
  const own = present.filter((r) => isOwnItem(r.state)).length
  const fresh = rows.filter((r) => r.state === 'newInBase').length
  const noun = isPortableText(baseItems ?? value) ? 'block' : 'item'
  const summary = `${own} of ${present.length} ${noun}${present.length === 1 ? '' : 's'} ${own === 1 ? 'has its' : 'have their'} own value${fresh ? ` · ${fresh} new in ${BASE_NAME}` : ''}`
  const description = own || fresh ? summary : `Every ${noun} follows ${BASE_NAME}`
  const field = props.renderDefault({...props, description} as FieldProps)

  if (option === 'A')
    return (
      <ItemContext.Provider
        value={{rows: new Map(rows.map((r) => [r.key, r])), act, variantTitle: variant.title}}
      >
        <Stack gap={3}>
          {field}
          {rows
            .filter((r) => r.state === 'newInBase')
            .map((r) => (
              <Ghost act={act} key={r.key} row={r} />
            ))}
        </Stack>
      </ItemContext.Provider>
    )

  if (option === 'B')
    return (
      <Stack gap={3}>
        {field}
        <Card padding={2} radius={2} tone="transparent">
          <Stack gap={1}>
            {rows.map((r, i) => (
              <Flex align="center" gap={3} key={r.key} paddingX={2} paddingY={1}>
                <Box style={{width: 24, flex: 'none'}}>
                  <Text muted size={1}>
                    {r.value === undefined ? '+' : String(i + 1)}
                  </Text>
                </Box>
                <Box flex={1}>
                  <Text
                    muted={!isOwnItem(r.state) && r.state !== 'newInBase'}
                    size={1}
                    textOverflow="ellipsis"
                  >
                    {itemText(r.value ?? r.baseValue)}
                  </Text>
                </Box>
                <Badge tone={TONE[r.state]}>{ITEM_STATE_WORDS[r.state]}</Badge>
                <RowAction act={act} row={r} />
              </Flex>
            ))}
          </Stack>
        </Card>
      </Stack>
    )

  // C · Side by side
  return (
    <Stack gap={3}>
      {field}
      <Card padding={3} radius={2} tone="transparent">
        <Stack gap={3}>
          <div style={TWO}>
            <Text muted size={0} weight="semibold">
              {BASE_NAME.toUpperCase()}
            </Text>
            <Text muted size={0} weight="semibold">
              {variant.title.toUpperCase()}
            </Text>
          </div>
          {rows.map((r) => (
            <div key={r.key} style={TWO}>
              <Text muted size={1}>
                {r.baseValue === undefined ? '—' : itemText(r.baseValue)}
              </Text>
              <Flex align="flex-start" gap={2}>
                <Box
                  flex={1}
                  style={
                    BAR[r.state]
                      ? {borderLeft: `2px solid ${BAR[r.state]}`, paddingLeft: 8}
                      : undefined
                  }
                >
                  <Text muted={!isOwnItem(r.state)} size={1}>
                    {r.value === undefined
                      ? r.state === 'newInBase'
                        ? 'Not here yet'
                        : 'Removed here'
                      : isOwnItem(r.state)
                        ? itemText(r.value)
                        : `Follows ${BASE_NAME}`}
                  </Text>
                </Box>
                <RowAction act={act} row={r} />
              </Flex>
            </div>
          ))}
        </Stack>
      </Card>
    </Stack>
  )
}

const isPortableText = (v: unknown) => isKeyedArray(v) && v.every((item) => item._type === 'block')

/** The one action an item offers up front. */
function RowAction(props: {row: ItemRow; act: ItemActions}) {
  const {row, act} = props
  const button = (text: string, onClick: () => void) => (
    <Button fontSize={1} mode="bleed" onClick={onClick} padding={2} text={text} />
  )
  if (row.state === 'newInBase') return button('Add here', () => act.addHere(row))
  if (row.state === 'emptyOnPurpose') return button('Restore', () => act.addHere(row))
  if (row.state === 'onlyHere') return button('Remove', () => act.remove(row))
  if (row.state === 'baseChanged' || row.state === 'conflict')
    return (
      <Flex gap={1}>
        {button(`Take ${BASE_NAME}'s`, () => act.reset(row))}
        {button('Keep mine', () => act.keepMine(row))}
      </Flex>
    )
  if (isOwnItem(row.state)) return button('Reset', () => act.reset(row))
  return <Box style={{width: 54}} />
}

/** Option A: a base block this variant does not have yet, waiting under the field. */
function Ghost(props: {row: ItemRow; act: ItemActions}) {
  return (
    <Card padding={3} radius={2} style={{border: '1px dashed var(--card-border-color)'}}>
      <Flex align="center" gap={3}>
        <Badge tone="primary">{ITEM_STATE_WORDS.newInBase}</Badge>
        <Box flex={1}>
          <Text muted size={1} textOverflow="ellipsis">
            {itemText(props.row.baseValue)}
          </Text>
        </Box>
        <RowAction act={props.act} row={props.row} />
      </Flex>
    </Card>
  )
}

/**
 * Option A's block renderer: a block with its own value gets the purple bar, its state, Reset block
 * to base and the base text under it. A synced block renders as it always does. Everything added is
 * outside the editable text.
 */
export function BlockSync(props: BlockProps) {
  const ctx = use(ItemContext)
  const row = ctx?.rows.get(props.value._key)
  if (!ctx || !row || !BAR[row.state]) return props.renderDefault(props)
  return (
    <Box style={{borderLeft: `2px solid ${BAR[row.state]}`, paddingLeft: 10, marginLeft: -12}}>
      <Flex
        align="center"
        contentEditable={false}
        gap={2}
        paddingBottom={1}
        style={{userSelect: 'none'}}
      >
        <Badge tone={TONE[row.state]}>{ITEM_STATE_WORDS[row.state]}</Badge>
        <Box flex={1} />
        <RowAction act={ctx.act} row={row} />
      </Flex>
      {props.renderDefault(props)}
      {row.baseValue !== undefined ? (
        <Box contentEditable={false} paddingTop={1} style={{userSelect: 'none'}}>
          <Text muted size={1}>{`${BASE_NAME}: “${itemText(row.baseValue)}”`}</Text>
        </Box>
      ) : null}
    </Box>
  )
}

/** For the base's fan-out: does this variant have its own value in any item of the field? */
export function ownItemCount(
  syncSet: SyncSet,
  variant: VariantDoc,
  name: string,
  value: unknown,
): number {
  return rowsOf(syncSet, variant, name, value).filter(
    (r) => r.value !== undefined && isOwnItem(r.state),
  ).length
}
