import {EllipsisHorizontalIcon} from '@sanity/icons/EllipsisHorizontal'
import {LinkIcon} from '@sanity/icons/Link'
import {LockIcon} from '@sanity/icons/Lock'
import {UnlinkIcon} from '@sanity/icons/Unlink'
import {Badge, Box, Button, Card, Dialog, Flex, Stack, Text, TextInput} from '@sanity/ui'
import {Menu, MenuButton, MenuDivider, MenuItem} from '@sanity/ui/menu'
import {Popover} from '@sanity/ui/popover'
import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  type FieldProps,
  type PatchEvent,
  set,
  unset,
  useClient,
  useCurrentUser,
  useFormValue,
  useSchema,
} from 'sanity'
import {useRouter} from 'sanity/router'

import {
  BASE_ID as SCENARIO_ID,
  POLICY,
  VARIANTS as SCENARIO,
} from '../../datasets/field-level/scenario'
import {type Choice} from '../../kit/options/selection'
import {useChoice} from '../../kit/options/store'
import {
  FIELD_STATE_WORDS,
  type FieldState,
  fieldState,
  parseItemPath,
  type PolicyScope,
  PROPAGATION_WORDS,
  propagationPlan,
  ruleFor,
} from './contract'
import {InVariantItems, syncsPerItem} from './Items'
import * as lake from './mockLake'
import {fieldLevelRows} from './rows'
import {refreshSyncSet, type SyncSet, useSyncSet, type VariantDoc} from './useSyncSet'

// Field-level variants, two goals with three ways each:
//  CV-T5.2 Field states in a variant: A quiet marks (Flow A), B a state on every field, C gutter links.
//  DS-FLB Fan-out on the base: A count and popover (Flow D), B inline under the field, C compare dialog.
// Every option reads the same states from mockLake.ts through contract.ts; only the drawing differs.

const [VARIANT_ROW, BASE_ROW, ITEM_ROW] = fieldLevelRows
const BASE_NAME = 'Default'

type Tone = 'default' | 'primary' | 'caution' | 'critical' | 'positive' | 'suggest'
const TONE: Record<FieldState, Tone> = {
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
}
const BAR: Record<FieldState, string | null> = {
  synced: null,
  syncsOnPublish: null,
  changed: 'var(--card-badge-suggest-dot-color)',
  baseChanged: 'var(--card-badge-caution-dot-color)',
  needsValue: 'var(--card-badge-caution-dot-color)',
  locked: 'var(--card-border-color)',
  emptyOnPurpose: 'var(--card-badge-suggest-dot-color)',
  conflict: 'var(--card-badge-critical-dot-color)',
  resynced: 'var(--card-badge-positive-dot-color)',
  behind: 'var(--card-badge-primary-dot-color)',
}
const OWN = (s: FieldState) =>
  s === 'changed' || s === 'baseChanged' || s === 'conflict' || s === 'emptyOnPurpose'

const useLake = () => useSyncExternalStore(lake.subscribe, lake.getVersion)

/** A value in a few words: text as is, portable text as its words, the rest by kind. */
function preview(value: unknown): string {
  if (value === undefined || value === null || value === '') return 'Empty'
  if (typeof value === 'string') return value.length > 70 ? `${value.slice(0, 70)}…` : value
  if (Array.isArray(value)) {
    const words = value
      .flatMap((b) =>
        b && typeof b === 'object' && 'children' in b ? (b.children as {text?: string}[]) : [],
      )
      .map((c) => c.text ?? '')
      .join(' ')
      .trim()
    if (words) return preview(words)
    return `${value.length} item${value.length === 1 ? '' : 's'}`
  }
  if (typeof value === 'object') {
    const v = value as Record<string, unknown>
    if (v._type === 'image' || v.asset) return 'Image'
    if (v._type === 'slug' && typeof v.current === 'string') return v.current
    return 'Object'
  }
  return String(value)
}

const fieldName = (props: FieldProps) =>
  props.path.length === 1 && typeof props.path[0] === 'string' && !props.path[0].startsWith('_')
    ? props.path[0]
    : null

export function FieldSync(props: FieldProps) {
  const variantOption = useChoice(VARIANT_ROW)
  const baseOption = useChoice(BASE_ROW)
  const itemOption = useChoice(ITEM_ROW)
  const name = fieldName(props)
  if (
    !name ||
    (variantOption === 'baseline' && baseOption === 'baseline' && itemOption === 'baseline')
  )
    return props.renderDefault(props)
  return (
    <FieldSyncOn
      {...props}
      baseOption={baseOption}
      itemOption={itemOption}
      name={name}
      variantOption={variantOption}
    />
  )
}

function FieldSyncOn(
  props: FieldProps & {name: string; variantOption: Choice; baseOption: Choice; itemOption: Choice},
) {
  const id = useFormValue(['_id']) as string | undefined
  const value = useFormValue([props.name])
  const fields = useFieldNames()
  useLake()
  const syncSet = useSyncSet(id)
  const router = useRouter()
  const inVariant = Boolean(
    id?.startsWith('versions.') && typeof router.stickyParams.variant === 'string',
  )
  useEffect(() => {
    if (syncSet?.ready && syncSet.baseId === SCENARIO_ID) seedOnce(syncSet)
  }, [syncSet])
  if (!syncSet?.ready || !id) return props.renderDefault(props)
  // A variant's draft may not exist yet (Studio names it before the first edit), so fall back on
  // the variant chosen in the navbar: `variant:<name>` is `_.variants.<name>`.
  const chosen = String(router.stickyParams.variant ?? '').replace(/^variant:/, '')
  const variant =
    syncSet.variants.find((v) => v.ids.includes(id)) ??
    syncSet.variants.find((v) => v.ref === `_.variants.${chosen}`)
  // DS-FLI: a keyed list under the Sync rule syncs per item, in place of the whole-field marks.
  if (
    inVariant &&
    variant &&
    props.itemOption !== 'baseline' &&
    syncsPerItem(syncSet, variant, props.name, value)
  )
    return <InVariantItems {...props} option={props.itemOption} set={syncSet} variant={variant} />
  if (inVariant && variant && props.variantOption !== 'baseline')
    return <InVariant {...props} option={props.variantOption} set={syncSet} variant={variant} />
  if (!id.startsWith('versions.') && props.baseOption !== 'baseline' && syncSet.variants.length)
    return (
      <Stack gap={4}>
        {props.name === fields[0] ? <BaseSyncBanner fields={fields} set={syncSet} /> : null}
        <OnBase {...props} option={props.baseOption} set={syncSet} />
      </Stack>
    )
  return props.renderDefault(props)
}

/** The field-level workspace's scenario: its rules and "Base changed" fields go into the mock once. */
function seedOnce(syncSet: SyncSet) {
  if (!syncSet.basePublished || syncSet.variants.every((v) => lake.variantData(v.id))) return
  const base = syncSet.basePublished
  lake.seedScenario({
    baseId: syncSet.baseId,
    baseRev: base._rev ?? 'seed',
    policy: POLICY,
    base,
    baseDraft: syncSet.baseDraft,
    paths: Object.keys(base).filter((k) => !k.startsWith('_')),
    variants: syncSet.variants.map((v) => ({
      id: v.id,
      dimensions: v.dimensions,
      doc: v.doc,
      baseBefore: SCENARIO.find((s) => `_.variants.${s.id}` === v.ref)?.baseBefore,
      conflicts: SCENARIO.find((s) => `_.variants.${s.id}` === v.ref)?.conflicts,
    })),
  })
}

// --- Shared: one field's state in one variant -------------------------------------------------

/** The top-level fields of this document type, in schema order. */
function useFieldNames(): string[] {
  const type = useFormValue(['_type']) as string | undefined
  const schema = useSchema()
  return useMemo(() => {
    const t = type ? schema.get(type) : undefined
    const fields = t && 'fields' in t ? (t.fields as {name: string}[]) : []
    return fields.map((f) => f.name).filter((n) => !n.startsWith('_'))
  }, [schema, type])
}

function stateOf(syncSet: SyncSet, variant: VariantDoc, path: string, value: unknown): FieldState {
  const basePublished = syncSet.basePublished?.[path]
  const unregistered = !lake.variantData(variant.id)
  const differs = JSON.stringify(value ?? null) !== JSON.stringify(basePublished ?? null)
  // Synced per item (DS-FLI): the field has its own value when any of its items has a record.
  const itemRecord = lake
    .variantData(variant.id)
    ?.unsynced.find((u) => parseItemPath(u.path)?.field === path)
  return fieldState({
    path,
    rule: ruleFor(lake.baseData(syncSet.baseId).policy, path, variant.dimensions, variant.id),
    unsynced:
      lake.unsyncedOf(variant.id, path) ??
      (differs && itemRecord ? {...itemRecord, path, baseValue: basePublished} : undefined) ??
      (unregistered && differs
        ? {path, baseRev: '', baseValue: basePublished, at: '', by: {kind: 'api', id: 'migration'}}
        : undefined),
    basePublished,
    baseCurrent: (syncSet.baseDraft ?? syncSet.basePublished)?.[path],
    variantValue: value,
    resyncedAt: lake.resyncedAtOf(variant.id, path),
    propagation: lake.baseData(syncSet.baseId).propagation,
  })
}

interface Actions {
  reset: () => void
  keepMine: () => void
  stopFollowing: () => void
  copyFrom: (other: VariantDoc) => void
  pretend: () => void
  takeIncoming: () => void
}

function InVariant(
  props: FieldProps & {name: string; set: SyncSet; variant: VariantDoc; option: Choice},
) {
  const {name, set: syncSet, variant, option} = props
  useLake()
  const user = useCurrentUser()
  const userId = user?.id ?? 'unknown'
  const doc = useFormValue([]) as Record<string, unknown>
  const value = doc?.[name]
  const fields = useFieldNames()
  const basePublished = syncSet.basePublished?.[name]
  const baseRev = syncSet.basePublished?._rev ?? 'unpublished'

  useEffect(() => {
    lake.ensureVariant({
      baseId: syncSet.baseId,
      baseRev,
      variantId: variant.id,
      dimensions: variant.dimensions,
      paths: fields,
      base: syncSet.basePublished ?? {},
      variant: variant.doc,
    })
  }, [syncSet, baseRev, variant, fields])

  const state = stateOf(syncSet, variant, name, value)
  const differs = JSON.stringify(value ?? null) !== JSON.stringify(basePublished ?? null)
  const known = Boolean(lake.variantData(variant.id))
  const unsynced = Boolean(lake.unsyncedOf(variant.id, name))
  // Editing unsyncs: the Content Lake does it on the write, the prototype on the value. A value
  // that still equals the base at the last sync is not an edit: the base moved (When I sync).
  const snapshot = lake.syncedBaseValue(syncSet.baseId, name)
  // A form still loading has no revision yet, and its empty values are not edits.
  const loaded = typeof doc?._rev === 'string'
  const edited =
    loaded &&
    differs &&
    (!snapshot || JSON.stringify(value ?? null) !== JSON.stringify(snapshot.value ?? null))
  useEffect(() => {
    if (known && edited && !unsynced)
      lake.recordWrite({
        variantId: variant.id,
        path: name,
        baseRev,
        baseValue: basePublished,
        userId,
      })
  }, [known, edited, unsynced, variant.id, name, baseRev, basePublished, userId])

  const onChange =
    'inputProps' in props ? (props.inputProps.onChange as (p: PatchEvent | unknown) => void) : null
  const write = (next: unknown) => onChange?.(next === undefined ? unset() : set(next))
  const others = syncSet.variants.filter((v) => v.id !== variant.id)
  const dims = Object.keys(variant.dimensions)
  const act: Actions = {
    reset: () => {
      write(basePublished)
      lake.resync(variant.id, [name])
    },
    keepMine: () => lake.acknowledgeBase(variant.id, name, baseRev, basePublished),
    stopFollowing: () => lake.unsync(variant.id, name, baseRev, basePublished, userId),
    copyFrom: (other) => {
      write(other.doc[name])
      lake.unsync(variant.id, name, baseRev, basePublished, userId)
    },
    pretend: () => lake.pretendBaseChanged(variant.id, name),
    takeIncoming: () => {
      write((syncSet.baseDraft ?? syncSet.basePublished)?.[name])
      lake.resync(variant.id, [name])
    },
  }
  const hint: Partial<Record<FieldState, string>> = {
    changed: `Differs from ${BASE_NAME}. ${BASE_NAME}: “${preview(basePublished)}”`,
    baseChanged: `${BASE_NAME} changed since this variant got its own value. ${BASE_NAME} now: “${preview(basePublished)}”`,
    needsValue: `Every ${dims[0] ?? 'audience'} variant gives its own value. Type to add one.`,
    syncsOnPublish: `Follows ${BASE_NAME}. Updates when ${BASE_NAME} publishes.`,
    emptyOnPurpose: `No value for ${variant.title}, on purpose. ${BASE_NAME}: “${preview(basePublished)}”`,
    conflict: `${BASE_NAME} and ${variant.title} both changed this since the last sync. ${BASE_NAME} is bringing: “${preview((syncSet.baseDraft ?? syncSet.basePublished)?.[name])}”`,
    resynced: `Back to following ${BASE_NAME}.`,
    behind: `${BASE_NAME} has a newer value: “${preview(basePublished)}”. It arrives when someone syncs.`,
  }

  // The hint goes in the field's own description slot (options A and B), so Studio lines it up.
  const description = option === 'C' ? props.description : (hint[state] ?? props.description)
  const shown = {...props, description} as FieldProps
  // Marks go in the header's slot, which Studio lays out beside the field actions (⋯, comment), so
  // the two never overlap.
  const renderField = (slot?: ReactNode) => {
    // oxlint-disable-next-line typescript/no-deprecated -- prototype: the header's only slot beside the field actions; shipping needs a public one
    const withSlot = slot ? ({...shown, __internal_slot: slot} as FieldProps) : shown
    return state === 'locked' && 'inputProps' in props
      ? props.renderDefault({
          ...withSlot,
          inputProps: {...props.inputProps, readOnly: true},
        } as FieldProps)
      : props.renderDefault(withSlot)
  }
  const field = renderField()

  // The menu every option shares; each option shows a different slice of it up front.
  const syncMenu = (
    <Menu>
      {OWN(state) ? (
        <MenuItem fontSize={1} onClick={act.reset} text={`Reset to ${BASE_NAME}`} />
      ) : null}
      {state === 'behind' ? (
        <MenuItem fontSize={1} onClick={act.reset} text={`Take ${BASE_NAME}'s new value now`} />
      ) : null}
      {state === 'synced' || state === 'syncsOnPublish' ? (
        <MenuItem
          fontSize={1}
          onClick={act.stopFollowing}
          text={`Keep this value, stop following ${BASE_NAME}`}
        />
      ) : null}
      {state === 'baseChanged' ? (
        <MenuItem fontSize={1} onClick={act.keepMine} text="Keep mine" />
      ) : null}
      {others.length ? <MenuDivider /> : null}
      {others.map((o) => (
        <MenuItem
          fontSize={1}
          key={o.id}
          onClick={() => act.copyFrom(o)}
          text={`Copy from ${o.title}`}
        />
      ))}
      {state === 'changed' ? (
        <>
          <MenuDivider />
          <MenuItem
            fontSize={1}
            onClick={act.pretend}
            text={`Prototype: pretend ${BASE_NAME} changed`}
            tone="caution"
          />
        </>
      ) : null}
    </Menu>
  )
  const menuButton = (text?: string) => (
    <MenuButton
      button={
        <Button
          fontSize={1}
          icon={text ? undefined : EllipsisHorizontalIcon}
          mode="bleed"
          padding={2}
          text={text}
          title={text ?? 'More'}
        />
      }
      id={`fl-menu-${variant.id}-${name}`}
      menu={syncMenu}
      popover={{portal: true, placement: 'bottom-end'}}
    />
  )

  const banner =
    option === 'A' && name === fields[0] ? (
      <VariantBanner doc={doc} fields={fields} syncSet={syncSet} variant={variant} />
    ) : null

  // A · Quiet marks
  if (option === 'A') {
    if (lake.getOnlyChanges() && !OWN(state) && state !== 'needsValue') return banner
    const bar = BAR[state]
    if (!bar)
      return (
        <Stack gap={4}>
          {banner}
          {field}
        </Stack>
      )
    return (
      <Stack gap={4}>
        {banner}
        <Marked bar={bar}>
          {renderField(
            <Flex align="center" gap={1}>
              <Badge tone={TONE[state]}>{FIELD_STATE_WORDS[state]}</Badge>
              {state === 'changed' ? (
                <Button
                  fontSize={1}
                  mode="bleed"
                  onClick={act.reset}
                  padding={2}
                  text={`Reset to ${BASE_NAME}`}
                />
              ) : null}
              {state === 'baseChanged' ? (
                <>
                  <Button
                    fontSize={1}
                    mode="bleed"
                    onClick={act.reset}
                    padding={2}
                    text={`Take ${BASE_NAME}'s value`}
                  />
                  <Button
                    fontSize={1}
                    mode="bleed"
                    onClick={act.keepMine}
                    padding={2}
                    text="Keep mine"
                  />
                </>
              ) : null}
              {state === 'behind' ? (
                <Button
                  fontSize={1}
                  mode="bleed"
                  onClick={act.reset}
                  padding={2}
                  text="Take it now"
                />
              ) : null}
              {state === 'conflict' ? (
                <>
                  <Button
                    fontSize={1}
                    mode="bleed"
                    onClick={act.takeIncoming}
                    padding={2}
                    text={`Take ${BASE_NAME}'s`}
                  />
                  <Button
                    fontSize={1}
                    mode="bleed"
                    onClick={act.keepMine}
                    padding={2}
                    text="Keep mine"
                  />
                </>
              ) : null}
              {state === 'locked' ? null : menuButton()}
            </Flex>,
          )}
        </Marked>
      </Stack>
    )
  }

  // B · A state on every field
  if (option === 'B') {
    return (
      <>
        {renderField(
          <Flex align="center" gap={1}>
            <Badge tone={TONE[state]}>{FIELD_STATE_WORDS[state]}</Badge>
            {state === 'locked' ? null : menuButton('Sync')}
          </Flex>,
        )}
      </>
    )
  }

  // C · Gutter links
  return (
    <GutterLink act={act} hint={hint[state]} others={others} state={state}>
      {field}
    </GutterLink>
  )
}

function Marked(props: {bar: string; children: ReactNode}) {
  return (
    <Box style={{borderLeft: `2px solid ${props.bar}`, paddingLeft: 12, marginLeft: -14}}>
      {props.children}
    </Box>
  )
}

function GutterLink(props: {
  state: FieldState
  hint: string | undefined
  act: Actions
  others: VariantDoc[]
  children: ReactNode
}) {
  const {state, act} = props
  const [open, setOpen] = useState(false)
  const icon = state === 'locked' ? LockIcon : OWN(state) ? UnlinkIcon : LinkIcon
  const color = BAR[state] && state !== 'locked' ? BAR[state]! : 'var(--card-muted-fg-color)'
  const run = (f: () => void) => () => {
    f()
    setOpen(false)
  }
  const body =
    props.hint ??
    (state === 'synced'
      ? `Follows ${BASE_NAME}. Edit to give this variant its own value.`
      : `Locked by ${BASE_NAME}. Every variant keeps its value.`)
  return (
    <Box style={{position: 'relative'}}>
      <Box style={{position: 'absolute', left: -38, top: -6}}>
        <Popover
          content={
            <Card padding={3} radius={2} style={{maxWidth: 320}}>
              <Stack gap={3}>
                <Flex align="center" gap={2}>
                  <Badge tone={TONE[state]}>{FIELD_STATE_WORDS[state]}</Badge>
                  <Box flex={1} />
                  <Button
                    fontSize={1}
                    mode="bleed"
                    onClick={() => setOpen(false)}
                    padding={1}
                    text="Close"
                  />
                </Flex>
                <Text size={1}>{body}</Text>
                <Flex gap={2} wrap="wrap">
                  {OWN(state) ? (
                    <Button
                      fontSize={1}
                      mode="ghost"
                      onClick={run(act.reset)}
                      text={`Reset to ${BASE_NAME}`}
                    />
                  ) : null}
                  {state === 'baseChanged' ? (
                    <Button
                      fontSize={1}
                      mode="ghost"
                      onClick={run(act.keepMine)}
                      text="Keep mine"
                    />
                  ) : null}
                  {state === 'synced' ? (
                    <Button
                      fontSize={1}
                      mode="ghost"
                      onClick={run(act.stopFollowing)}
                      text="Keep, stop following"
                    />
                  ) : null}
                  {state !== 'locked'
                    ? props.others.map((o) => (
                        <Button
                          fontSize={1}
                          key={o.id}
                          mode="bleed"
                          onClick={run(() => act.copyFrom(o))}
                          text={`Copy from ${o.title}`}
                        />
                      ))
                    : null}
                </Flex>
              </Stack>
            </Card>
          }
          open={open}
          placement="left-start"
          portal
        >
          <Button
            aria-label={FIELD_STATE_WORDS[state]}
            icon={icon}
            mode="bleed"
            onClick={() => setOpen(!open)}
            padding={2}
            style={{color}}
            title={FIELD_STATE_WORDS[state]}
          />
        </Popover>
      </Box>
      {props.children}
    </Box>
  )
}

/** Option A's one banner, above the first field: the rule said once, and Show only changes. */
function VariantBanner(props: {
  fields: string[]
  doc: Record<string, unknown>
  syncSet: SyncSet
  variant: VariantDoc
}) {
  const {fields, doc, syncSet, variant} = props
  const onlyChanges = lake.getOnlyChanges()
  const states = fields.map((f) => stateOf(syncSet, variant, f, doc?.[f]))
  const own = states.filter(OWN).length
  const needs = states.filter((s) => s === 'needsValue').length
  const locked = states.filter((s) => s === 'locked').length
  const following = states.length - own - needs - locked
  const text =
    own === 0 && needs === 0
      ? `All ${states.length} fields follow ${BASE_NAME}. Type in any field to change it for ${variant.title} only.`
      : `${own} of ${states.length} fields have their own value for ${variant.title}.${needs ? ` ${needs} need${needs === 1 ? 's' : ''} a value.` : ''} The rest follow ${BASE_NAME}.`
  return (
    <Card padding={3} radius={2} tone="suggest">
      <Stack gap={3}>
        <Flex align="center" gap={3}>
          <Box flex={1}>
            <Text size={1}>{text}</Text>
          </Box>
          <Button
            fontSize={1}
            mode="ghost"
            onClick={() => lake.setOnlyChanges(!onlyChanges)}
            padding={2}
            text={onlyChanges ? 'Show all fields' : 'Show only changes'}
          />
          <Button
            fontSize={1}
            mode="bleed"
            onClick={lake.resetMock}
            padding={2}
            text="Prototype: reset sync data"
            title="Forget the faked sync data in this browser and seed it again"
          />
        </Flex>
        {onlyChanges && following + locked > 0 ? (
          <Text muted size={1}>
            {`${following} synced field${following === 1 ? '' : 's'}${locked ? ` and ${locked} locked` : ''} hidden.`}
          </Text>
        ) : null}
      </Stack>
    </Card>
  )
}

// --- On the base ------------------------------------------------------------------------------

interface Row {
  v: VariantDoc
  value: unknown
  state: FieldState
}

function OnBase(props: FieldProps & {name: string; set: SyncSet; option: Choice}) {
  const {name, set: syncSet, option} = props
  useLake()
  const client0 = useClient({apiVersion: 'X'})
  const client = useMemo(
    () => client0.withConfig({apiVersion: 'X', perspective: 'raw', useCdn: false}),
    [client0],
  )
  const [open, setOpen] = useState(false)
  const [locking, setLocking] = useState(false)
  const [hover, setHover] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const baseId = syncSet.baseId
  const policy = lake.baseData(baseId).policy
  const basePublished = syncSet.basePublished?.[name]
  const rows: Row[] = syncSet.variants.map((v) => ({
    v,
    value: v.doc[name],
    state: stateOf(syncSet, v, name, v.doc[name]),
  }))
  const own = rows.filter((r) => OWN(r.state))
  const needs = rows.filter((r) => r.state === 'needsValue')
  const rule = policy.find((p) => p.path === name && p.rule !== 'sync')
  const dims = [...new Set(syncSet.variants.flatMap((v) => Object.keys(v.dimensions)))]
  const title = props.title || name

  // Editing a variant's value from the base: text and numbers, in place. Saving gives the variant
  // its own value, the same as typing in the variant (editing unsyncs).
  const [editing, setEditing] = useState<string | null>(null)
  const user = useCurrentUser()
  const editable = typeof basePublished === 'string' || typeof basePublished === 'number'
  const saveFor = async (r: Row, raw: string) => {
    const next = typeof basePublished === 'number' ? Number(raw) : raw
    setEditing(null)
    lake.recordWrite({
      variantId: r.v.id,
      path: name,
      baseRev: syncSet.basePublished?._rev ?? 'unpublished',
      baseValue: basePublished,
      userId: user?.id ?? 'unknown',
    })
    const refused = await client
      .patch(r.v.id)
      .set({[name]: next})
      .commit()
      .then(
        () => false,
        () => true,
      )
    setNote(refused ? 'The write was refused here, so the value stays as it is.' : null)
    refreshSyncSet(baseId)
  }

  const reset = async (targets: Row[]) => {
    for (const r of targets) lake.resync(r.v.id, [name])
    try {
      await Promise.all(
        targets.map((r) =>
          client
            .patch(r.v.id)
            .set({[name]: basePublished})
            .commit(),
        ),
      )
      setNote(null)
    } catch {
      setNote(
        'This dataset is read only here, so the values stay as they are. The prototype marks the fields synced.',
      )
    }
    refreshSyncSet(baseId)
  }
  const setRule = (next: 'sync' | 'needsValue', dimension?: string) => {
    for (const p of policy.filter((x) => x.path === name))
      lake.setPolicy(baseId, {...p, rule: 'sync'})
    const scope: PolicyScope = dimension ? {kind: 'dimension', dimension} : {kind: 'all'}
    if (next !== 'sync') lake.setPolicy(baseId, {path: name, rule: next, scope})
  }

  const ruleWords = !rule
    ? 'Rule: Sync'
    : rule.rule === 'lock'
      ? `Rule: Locked${rule.scope.kind === 'dimension' ? ` for ${rule.scope.dimension}` : ''}`
      : `Rule: Needs a value per ${rule.scope.kind === 'dimension' ? rule.scope.dimension : 'variant'}`
  const label =
    rule?.rule === 'lock'
      ? `Locked${rule.scope.kind === 'dimension' ? ` for ${rule.scope.dimension} variants` : ' for all variants'}`
      : own.length
        ? `Changed in ${own.length} variant${own.length === 1 ? '' : 's'}`
        : needs.length
          ? `${needs.length} need${needs.length === 1 ? 's' : ''} a value`
          : hover || open
            ? `Follows ${BASE_NAME} in all ${rows.length}`
            : null
  const loud = rule?.rule !== 'lock' && (own.length > 0 || needs.length > 0)

  const baseDraftValue = syncSet.baseDraft?.[name]
  const draftDiffers =
    syncSet.baseDraft !== null &&
    JSON.stringify(baseDraftValue ?? null) !== JSON.stringify(basePublished ?? null)
  const list = (compact: boolean) => (
    <Stack gap={compact ? 1 : 2}>
      <Flex align="center" gap={3} paddingY={1}>
        <Box style={{width: compact ? 150 : 170, flex: 'none'}}>
          <Text size={1} weight="semibold">
            {BASE_NAME}
          </Text>
        </Box>
        <Box flex={1}>
          <Text size={1} textOverflow="ellipsis">
            {draftDiffers
              ? `${preview(basePublished)} (published), ${preview(baseDraftValue)} (draft)`
              : preview(basePublished)}
          </Text>
        </Box>
      </Flex>
      {rows.map((r) => (
        <Flex align="center" gap={3} key={r.v.id} paddingY={1}>
          <Box style={{width: compact ? 150 : 170, flex: 'none'}}>
            <Text
              size={1}
              style={{color: 'var(--card-badge-suggest-fg-color)'}}
              textOverflow="ellipsis"
              weight="medium"
            >
              {`◆ ${r.v.title}`}
            </Text>
          </Box>
          <Box flex={1}>
            {editing === r.v.id ? (
              <InlineEdit
                initial={OWN(r.state) || r.state === 'needsValue' ? r.value : basePublished}
                onCancel={() => setEditing(null)}
                onSave={(next) => void saveFor(r, next)}
              />
            ) : (
              <Text muted={!OWN(r.state)} size={1} textOverflow="ellipsis">
                {OWN(r.state)
                  ? preview(r.value)
                  : r.state === 'needsValue'
                    ? 'No value yet'
                    : `Follows ${BASE_NAME}`}
              </Text>
            )}
          </Box>
          {editable && r.state !== 'locked' && editing !== r.v.id ? (
            <Button
              fontSize={1}
              mode="bleed"
              onClick={() => setEditing(r.v.id)}
              padding={2}
              text="Edit"
              title={`Give ${r.v.title} its own value, from here`}
            />
          ) : null}
          {OWN(r.state) ? (
            <Button
              fontSize={1}
              mode="bleed"
              onClick={() => void reset([r])}
              padding={2}
              text="Reset"
            />
          ) : (
            <Badge tone={TONE[r.state]}>{FIELD_STATE_WORDS[r.state]}</Badge>
          )}
        </Flex>
      ))}
    </Stack>
  )
  const footer = (
    <Flex align="center" gap={2} wrap="wrap">
      <MenuButton
        button={<Button fontSize={1} mode="bleed" padding={2} text={ruleWords} />}
        id={`fl-rule-${baseId}-${name}`}
        menu={
          <Menu>
            <MenuItem
              fontSize={1}
              onClick={() => setRule('sync')}
              text="Sync: variants follow until changed"
            />
            <MenuItem fontSize={1} onClick={() => setLocking(true)} text="Lock this field…" />
            {dims.map((d) => (
              <MenuItem
                fontSize={1}
                key={d}
                onClick={() => setRule('needsValue', d)}
                text={`Require a value per ${d}`}
              />
            ))}
          </Menu>
        }
        popover={{portal: true, placement: 'bottom-start'}}
      />
      <Box flex={1} />
      {own.length ? (
        <Button
          fontSize={1}
          mode="ghost"
          onClick={() => void reset(own)}
          text={`Reset all to ${BASE_NAME}`}
        />
      ) : null}
    </Flex>
  )
  const chip = label ? (
    <Button
      fontSize={1}
      icon={rule?.rule === 'lock' ? LockIcon : undefined}
      mode={loud ? 'ghost' : 'bleed'}
      onClick={() => setOpen(!open)}
      padding={2}
      text={label}
      tone={loud ? 'caution' : 'default'}
    />
  ) : null
  // The chip goes in the header's slot, beside Studio's field actions, never on top of them.
  const withSlot = (slot: ReactNode) =>
    // oxlint-disable-next-line typescript/no-deprecated -- prototype: the header's only slot beside the field actions; shipping needs a public one
    props.renderDefault(slot ? ({...props, __internal_slot: slot} as FieldProps) : props)
  const extras = (
    <>
      {footer}
      {note ? (
        <Text muted size={1}>
          {note}
        </Text>
      ) : null}
    </>
  )
  const lockDialog = locking ? (
    <LockDialog
      dims={dims}
      onClose={() => setLocking(false)}
      onLock={(choice, dimension) => {
        if (choice === 'reset') void reset(own)
        lake.setPolicy(baseId, {
          path: name,
          rule: 'lock',
          scope:
            choice === 'dimension' && dimension ? {kind: 'dimension', dimension} : {kind: 'all'},
          ...(choice === 'newOnly' ? {except: own.map((r) => r.v.id)} : {}),
        })
        setLocking(false)
      }}
      own={own}
      title={title}
    />
  ) : null
  const wrap = (children: ReactNode) => (
    <Box
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{position: 'relative'}}
    >
      {children}
      {lockDialog}
    </Box>
  )

  // A · Count and popover
  if (option === 'A')
    return wrap(
      <>
        {withSlot(
          chip ? (
            <Popover
              content={
                <Card padding={3} radius={2} style={{width: 440, maxWidth: '90vw'}}>
                  <Stack gap={3}>
                    <Text size={1} weight="semibold">{`${title} across variants`}</Text>
                    {list(false)}
                    {extras}
                  </Stack>
                </Card>
              }
              open={open}
              placement="bottom-end"
              portal
            >
              {chip}
            </Popover>
          ) : null,
        )}
      </>,
    )

  // B · Inline under the field
  if (option === 'B')
    return wrap(
      <Stack gap={3}>
        {withSlot(chip)}
        {open ? (
          <Box
            paddingLeft={3}
            style={{borderLeft: '2px solid var(--card-badge-suggest-dot-color)'}}
          >
            <Stack gap={2}>
              {list(true)}
              {extras}
            </Stack>
          </Box>
        ) : null}
      </Stack>,
    )

  // C · Compare every variant
  return wrap(
    <>
      {withSlot(chip)}
      {open ? (
        <Dialog
          header={`${title}: every variant`}
          id={`fl-compare-${baseId}-${name}`}
          onClose={() => setOpen(false)}
          width={2}
        >
          <Box padding={4}>
            <Stack gap={4}>
              {list(false)}
              {extras}
            </Stack>
          </Box>
        </Dialog>
      ) : null}
    </>,
  )
}

/**
 * On the base, above its first field: how base changes reach the variants, as the owner chose it.
 * On publish pushes the synced fields as soon as the base's published revision moves; When I sync
 * waits for Sync now. Both run the same plan (propagationPlan in contract.ts).
 */
function BaseSyncBanner(props: {set: SyncSet; fields: string[]}) {
  const {set: syncSet, fields} = props
  const client0 = useClient({apiVersion: 'X'})
  const client = useMemo(
    () => client0.withConfig({apiVersion: 'X', perspective: 'raw', useCdn: false}),
    [client0],
  )
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const baseId = syncSet.baseId
  const data = lake.baseData(baseId)
  const mode = data.propagation ?? 'onPublish'
  const rev = syncSet.basePublished?._rev
  const plan = syncSet.basePublished
    ? propagationPlan({
        paths: fields,
        base: syncSet.basePublished,
        policy: data.policy,
        variants: syncSet.variants.map((v) => ({
          id: v.id,
          doc: v.doc,
          dimensions: v.dimensions,
          unsynced: lake.variantData(v.id)?.unsynced ?? [],
        })),
      })
    : []
  const changes = plan.reduce((n, p) => n + Object.keys(p.set).length, 0)

  /** The writes themselves. Resolves to a note when they were refused. */
  const push = async (): Promise<string | null> => {
    if (!rev) return null
    // Marked first, so a publish is pushed once even while the writes are on their way.
    lake.markPropagated(baseId, rev, syncSet.basePublished ?? undefined)
    if (!plan.length) return null
    const refused = await Promise.all(
      plan.map((p) => client.patch(p.variantId).set(p.set).commit()),
    ).then(
      () => false,
      () => true,
    )
    refreshSyncSet(baseId)
    return refused ? 'The writes were refused here, so the variants keep their values.' : null
  }
  const run = async () => {
    setBusy(true)
    setNote(await push())
    setBusy(false)
  }

  // On publish: the base's published revision moved since the last push.
  const dueRev = mode === 'onPublish' && rev && rev !== data.syncedRev ? rev : null
  const pushOnPublish = useEffectEvent(() => void push().then(setNote))
  useEffect(() => {
    if (dueRev) pushOnPublish()
  }, [dueRev])

  const n = syncSet.variants.length
  return (
    <Card padding={3} radius={2} tone="primary">
      <Stack gap={3}>
        <Flex align="center" gap={3} wrap="wrap">
          <Box flex={1}>
            <Text size={1}>
              {`${n} variant${n === 1 ? ' follows' : 's follow'} this document. ${BASE_NAME}'s changes reach their synced fields:`}
            </Text>
          </Box>
          <Flex gap={1}>
            {(['onPublish', 'explicit'] as const).map((m) => (
              <Button
                fontSize={1}
                key={m}
                mode={mode === m ? 'default' : 'ghost'}
                onClick={() => lake.setPropagation(baseId, m)}
                padding={2}
                selected={mode === m}
                text={PROPAGATION_WORDS[m]}
                tone={mode === m ? 'primary' : 'default'}
              />
            ))}
          </Flex>
        </Flex>
        <Flex align="center" gap={3}>
          <Box flex={1}>
            <Text muted size={1}>
              {mode === 'onPublish'
                ? changes
                  ? `${changes} change${changes === 1 ? '' : 's'} reach the variants when ${BASE_NAME} publishes next.`
                  : `Every variant has ${BASE_NAME}'s published values. The next publish reaches them on its own.`
                : changes
                  ? `${changes} change${changes === 1 ? '' : 's'} wait in ${plan.length} variant${plan.length === 1 ? '' : 's'}. Nothing moves until you sync.`
                  : 'Every variant is up to date with the published base.'}
            </Text>
          </Box>
          {mode === 'explicit' ? (
            <Button
              disabled={!changes || busy}
              fontSize={1}
              mode="ghost"
              onClick={() => void run()}
              padding={2}
              text={busy ? 'Syncing…' : 'Sync now'}
              tone="primary"
            />
          ) : null}
        </Flex>
        {note ? (
          <Text muted size={1}>
            {note}
          </Text>
        ) : null}
      </Stack>
    </Card>
  )
}

/** One value, edited in place from the base: Enter saves, Escape cancels. */
function InlineEdit(props: {
  initial: unknown
  onSave: (value: string) => void
  onCancel: () => void
}) {
  const [text, setText] = useState(String(props.initial ?? ''))
  return (
    <Flex align="center" gap={1}>
      <Box flex={1}>
        <TextInput
          autoFocus
          fontSize={1}
          onChange={(event) => setText(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') props.onSave(text)
            if (event.key === 'Escape') props.onCancel()
          }}
          padding={2}
          value={text}
        />
      </Box>
      <Button
        fontSize={1}
        mode="ghost"
        onClick={() => props.onSave(text)}
        padding={2}
        text="Save"
        tone="primary"
      />
      <Button fontSize={1} mode="bleed" onClick={props.onCancel} padding={2} text="Cancel" />
    </Flex>
  )
}

type LockChoice = 'reset' | 'newOnly' | 'dimension'

/** Flow D step 2: locking never throws away a variant's own value without asking. */
function LockDialog(props: {
  title: string
  own: Row[]
  dims: string[]
  onClose: () => void
  onLock: (choice: LockChoice, dimension?: string) => void
}) {
  const n = props.own.length
  const [choice, setChoice] = useState<LockChoice>('reset')
  const options: [LockChoice, string][] = [
    [
      'reset',
      n
        ? `Reset ${n === 1 ? 'it' : `these ${n}`} to ${BASE_NAME}, then lock`
        : 'Lock for all variants',
    ],
  ]
  if (n) options.push(['newOnly', 'Lock for new variants only; keep these as they are'])
  if (props.dims[0])
    options.push(['dimension', `Lock per dimension: only ${props.dims[0]} variants`])
  return (
    <Dialog
      footer={
        <Flex gap={2} justify="flex-end" padding={3}>
          <Button mode="bleed" onClick={props.onClose} text="Cancel" />
          <Button
            onClick={() => props.onLock(choice, props.dims[0])}
            text={choice === 'reset' && n ? `Reset ${n} and lock` : 'Lock'}
            tone="primary"
          />
        </Flex>
      }
      header={`Lock ${props.title} for all variants?`}
      id="fl-lock"
      onClose={props.onClose}
      width={1}
    >
      <Box padding={4}>
        <Stack gap={4}>
          <Text size={1}>
            {`${n ? `${n} variant${n === 1 ? ' has its' : 's have their'} own value. ` : ''}Locked fields cannot change in any variant, by people, agents or the API.`}
          </Text>
          {props.own.map((r) => (
            <Card key={r.v.id} padding={2} radius={2} tone="suggest">
              <Text size={1}>{`◆ ${r.v.title}: “${preview(r.value)}”`}</Text>
            </Card>
          ))}
          <Stack gap={3}>
            {options.map(([key, text]) => (
              <Flex align="center" as="label" gap={2} key={key} style={{cursor: 'pointer'}}>
                <input
                  checked={choice === key}
                  name="fl-lock"
                  onChange={() => setChoice(key)}
                  type="radio"
                />
                <Text size={1}>{text}</Text>
              </Flex>
            ))}
          </Stack>
        </Stack>
      </Box>
    </Dialog>
  )
}
