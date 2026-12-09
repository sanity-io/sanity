import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {SyncIcon} from '@sanity/icons/Sync'
import {Badge, Box, Button, Card, Flex, Select, Stack, Text} from '@sanity/ui'
import {Menu, MenuButton, MenuDivider, MenuItem} from '@sanity/ui/menu'
import {useEffect, useState, useSyncExternalStore} from 'react'
import {type FieldProps, type PatchEvent, set, unset, useCurrentUser, useFormValue} from 'sanity'
import {useRouter} from 'sanity/router'

import {useChoice} from '../../kit/options/store'
import {
  FIELD_STATE_HINTS,
  FIELD_STATE_WORDS,
  type FieldRule,
  type FieldState,
  fieldState,
  type PolicyScope,
  ruleFor,
} from './contract'
import * as lake from './mockLake'
import {fieldLevelRows} from './rows'
import {baseIdOf, type SyncSet, useSyncSet, type VariantDoc} from './useSyncSet'

// CV-T5.2 field states and sync. A: in a variant, every top-level field says whether it follows the
// base, and editing unsyncs it. B: A, plus on the base each field shows how it varies across the
// variants, with the base owner's rule. The sync data comes from mockLake.ts (faked in this browser).

const ROW = fieldLevelRows[0]

const TONE: Record<
  FieldState,
  'default' | 'primary' | 'caution' | 'critical' | 'positive' | 'suggest'
> = {
  synced: 'default',
  changed: 'suggest',
  locked: 'default',
  needsValue: 'caution',
  baseChanged: 'caution',
  syncsOnPublish: 'primary',
}

const useLake = () => useSyncExternalStore(lake.subscribe, lake.getVersion)

const preview = (value: unknown): string => {
  if (value === undefined || value === null) return 'Empty'
  if (typeof value === 'string') return value.length > 80 ? `${value.slice(0, 80)}…` : value
  if (Array.isArray(value)) return `${value.length} item${value.length === 1 ? '' : 's'}`
  if (typeof value === 'object') return 'Object'
  return String(value)
}

const fieldName = (props: FieldProps) =>
  props.path.length === 1 && typeof props.path[0] === 'string' && !props.path[0].startsWith('_')
    ? props.path[0]
    : null

export function FieldSync(props: FieldProps) {
  const choice = useChoice(ROW)
  const name = fieldName(props)
  if (choice === 'baseline' || !name) return props.renderDefault(props)
  return <FieldSyncOn {...props} name={name} withBase={choice === 'B'} />
}

function FieldSyncOn(props: FieldProps & {name: string; withBase: boolean}) {
  const {name, withBase} = props
  const id = useFormValue(['_id']) as string | undefined
  const set0 = useSyncSet(id)
  const router = useRouter()
  const inVariant = Boolean(
    id?.startsWith('versions.') && typeof router.stickyParams.variant === 'string',
  )
  if (!set0?.ready || !id) return props.renderDefault(props)
  const variant = set0.variants.find((v) => v.id === id)
  if (inVariant && variant) return <InVariant {...props} set={set0} variant={variant} />
  if (!id.startsWith('versions.') && withBase && set0.variants.length > 0)
    return <OnBase {...props} set={set0} />
  return props.renderDefault(props)
}

// --- A: in a variant -------------------------------------------------------------------------

function InVariant(props: FieldProps & {name: string; set: SyncSet; variant: VariantDoc}) {
  const {name, set: syncSet, variant} = props
  useLake()
  const user = useCurrentUser()
  const value = useFormValue([name])
  const basePublished = syncSet.basePublished?.[name]
  const baseCurrent = (syncSet.baseDraft ?? syncSet.basePublished)?.[name]
  const baseRev = syncSet.basePublished?._rev ?? 'unpublished'
  const paths = Object.keys({...syncSet.basePublished, ...variant.doc}).filter(
    (p) => !p.startsWith('_'),
  )

  // The first sight of a variant registers it, with its existing differences unsynced.
  useEffect(() => {
    lake.ensureVariant({
      baseId: syncSet.baseId,
      baseRev,
      variantId: variant.id,
      dimensions: variant.dimensions,
      paths,
      base: syncSet.basePublished ?? {},
      variant: variant.doc,
    })
  })

  const unsynced = lake.unsyncedOf(variant.id, name)
  const rule = ruleFor(lake.baseData(syncSet.baseId).policy, name, variant.dimensions)
  const differs = JSON.stringify(value ?? null) !== JSON.stringify(basePublished ?? null)

  // "Editing unsyncs": the Content Lake does this on the write; the prototype does it on the value.
  useEffect(() => {
    if (!differs || unsynced || !lake.variantData(variant.id)) return
    lake.recordWrite({
      variantId: variant.id,
      path: name,
      baseRev,
      baseValue: basePublished,
      userId: user?.id ?? 'unknown',
    })
  }, [differs, unsynced, variant.id, name, baseRev, basePublished, user?.id])

  // A lock refuses the write: the Content Lake would turn the typed value away.
  const refused = differs && rule === 'lock'
  const state = fieldState({
    path: name,
    rule,
    unsynced,
    basePublished,
    baseCurrent,
    variantValue: value,
  })
  const onChange =
    'inputProps' in props ? (props.inputProps.onChange as (p: PatchEvent | unknown) => void) : null
  const copy = (next: unknown) => onChange?.(next === undefined ? unset() : set(next))

  const resyncFrom = (from: 'base' | VariantDoc) => {
    copy(from === 'base' ? basePublished : from.doc[name])
    lake.resync(variant.id, [name])
  }
  const others = syncSet.variants.filter((v) => v.id !== variant.id)

  const field =
    state === 'locked' && 'inputProps' in props
      ? props.renderDefault({
          ...props,
          inputProps: {...props.inputProps, readOnly: true},
        } as FieldProps)
      : props.renderDefault(props)

  return (
    <Stack gap={2} data-testid="field-sync">
      <Flex align="center" gap={2}>
        <Badge tone={TONE[state]} title={FIELD_STATE_HINTS[state]} data-testid="field-sync-state">
          {state === 'locked' ? '🔒 ' : ''}
          {FIELD_STATE_WORDS[state]}
        </Badge>
        <Box flex={1}>
          <Text muted size={0}>
            {state === 'baseChanged'
              ? 'The base has changed since this variant got its own value.'
              : FIELD_STATE_HINTS[state]}
          </Text>
        </Box>
        {state === 'locked' ? null : (
          <MenuButton
            id={`field-sync-${variant.id}-${name}`}
            button={<Button fontSize={0} icon={SyncIcon} mode="bleed" padding={2} text="Sync" />}
            menu={
              <Menu>
                {unsynced ? (
                  <MenuItem
                    fontSize={1}
                    onClick={() => resyncFrom('base')}
                    text="Re-sync from base"
                  />
                ) : (
                  <MenuItem
                    fontSize={1}
                    onClick={() =>
                      lake.unsync(variant.id, name, baseRev, basePublished, user?.id ?? 'unknown')
                    }
                    text="Keep this value, stop following the base"
                  />
                )}
                {others.length ? <MenuDivider /> : null}
                {others.map((other) => (
                  <MenuItem
                    fontSize={1}
                    key={other.id}
                    onClick={() => {
                      copy(other.doc[name])
                      lake.unsync(variant.id, name, baseRev, basePublished, user?.id ?? 'unknown')
                    }}
                    text={`Copy from ${other.title}`}
                  />
                ))}
                {unsynced && state !== 'baseChanged' ? (
                  <>
                    <MenuDivider />
                    <MenuItem
                      fontSize={1}
                      onClick={() => lake.pretendBaseChanged(variant.id, name)}
                      text="Prototype: pretend the base changed"
                      tone="caution"
                    />
                  </>
                ) : null}
              </Menu>
            }
            popover={{portal: true, placement: 'bottom-end'}}
          />
        )}
      </Flex>
      {state === 'baseChanged' ? (
        <Card padding={2} radius={2} tone="caution">
          <Text size={1}>Base now: {preview(basePublished)}</Text>
        </Card>
      ) : null}
      {refused ? (
        <Card padding={2} radius={2} tone="critical">
          <Text size={1}>
            This field is locked by the base. The Content Lake refuses the change.
          </Text>
        </Card>
      ) : null}
      {field}
    </Stack>
  )
}

// --- B: on the base --------------------------------------------------------------------------

function OnBase(props: FieldProps & {name: string; set: SyncSet}) {
  const {name, set: syncSet} = props
  useLake()
  const [open, setOpen] = useState(false)
  const baseId = baseIdOf(syncSet.baseId)
  const policy = lake.baseData(baseId).policy
  const basePublished = syncSet.basePublished?.[name]
  const baseCurrent = (syncSet.baseDraft ?? syncSet.basePublished)?.[name]

  const rows = syncSet.variants.map((v) => {
    const value = v.doc[name]
    const differs = JSON.stringify(value ?? null) !== JSON.stringify(basePublished ?? null)
    const unsynced =
      lake.unsyncedOf(v.id, name) ??
      (differs && !lake.variantData(v.id)
        ? {
            path: name,
            baseRev: '',
            baseValue: basePublished,
            at: '',
            by: {kind: 'api' as const, id: 'migration'},
          }
        : undefined)
    const rule = ruleFor(policy, name, v.dimensions)
    return {
      v,
      value,
      state: fieldState({
        path: name,
        rule,
        unsynced,
        basePublished,
        baseCurrent,
        variantValue: value,
      }),
    }
  })
  const varying = rows.filter((r) => r.state === 'changed' || r.state === 'baseChanged').length
  const needs = rows.filter((r) => r.state === 'needsValue').length
  const dimensions = [...new Set(syncSet.variants.flatMap((v) => Object.keys(v.dimensions)))]

  const current = policy.find((p) => p.path === name)
  const ruleValue = current
    ? `${current.rule}|${current.scope.kind === 'dimension' ? current.scope.dimension : ''}`
    : 'sync|'
  const setRule = (value: string) => {
    for (const p of policy.filter((x) => x.path === name))
      lake.setPolicy(baseId, {...p, rule: 'sync'})
    const [rule, dimension] = value.split('|') as [FieldRule, string]
    const scope: PolicyScope = dimension ? {kind: 'dimension', dimension} : {kind: 'all'}
    if (rule !== 'sync') lake.setPolicy(baseId, {path: name, rule, scope})
  }

  const summary =
    current?.rule === 'lock'
      ? `Locked in all ${rows.length} variants`
      : varying === 0 && needs === 0
        ? `Synced in all ${rows.length} variants`
        : [
            varying ? `Varies in ${varying} of ${rows.length}` : '',
            needs ? `${needs} need a value` : '',
          ]
            .filter(Boolean)
            .join(' · ')

  return (
    <Stack gap={2} data-testid="field-sync-base">
      {props.renderDefault(props)}
      <Card border padding={2} radius={2} tone={varying || needs ? 'suggest' : 'transparent'}>
        <Stack gap={2}>
          <Flex align="center" gap={2}>
            <Button
              fontSize={0}
              icon={open ? ChevronDownIcon : ChevronRightIcon}
              mode="bleed"
              onClick={() => setOpen(!open)}
              padding={2}
              text={summary}
              data-testid="field-sync-summary"
            />
            <Box flex={1} />
            <Select
              fontSize={0}
              padding={2}
              value={ruleValue}
              onChange={(e) => setRule(e.currentTarget.value)}
            >
              <option value="sync|">Rule: Sync (default)</option>
              <option value="lock|">Rule: Lock for all variants</option>
              {dimensions.map((d) => (
                <option key={d} value={`needsValue|${d}`}>{`Rule: Needs a value per ${d}`}</option>
              ))}
            </Select>
          </Flex>
          {open
            ? rows.map(({v, value, state}) => (
                <Flex align="center" gap={2} key={v.id} paddingLeft={4}>
                  <Box style={{width: 140}}>
                    <Text size={1} weight="medium" textOverflow="ellipsis">
                      {v.title}
                    </Text>
                  </Box>
                  <Badge tone={TONE[state]} title={FIELD_STATE_HINTS[state]}>
                    {FIELD_STATE_WORDS[state]}
                  </Badge>
                  <Box flex={1}>
                    <Text muted={state === 'synced'} size={1} textOverflow="ellipsis">
                      {state === 'synced' || state === 'locked'
                        ? 'Same as the base'
                        : preview(value)}
                    </Text>
                  </Box>
                </Flex>
              ))
            : null}
        </Stack>
      </Card>
    </Stack>
  )
}
