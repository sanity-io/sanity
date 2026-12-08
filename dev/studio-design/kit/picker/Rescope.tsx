// Rescoping in the tool: change who gets an option and when, and move the milestones options aim
// at. Both write kit/rollout/plan.json through the dev server (kit/rollout/vitePlugin.ts), so they
// work in the local studio only; the change is then a one-file diff to commit and land. A deployed
// studio shows the plan and says where to change it.

import {Box, Button, Card, Flex, Select, Stack, Text, TextInput} from '@sanity/ui'
import {useEffect, useState} from 'react'

import {type CatalogCard} from '../catalog/catalog'
import {
  type Milestone,
  milestoneList,
  movesBack,
  PLAN,
  type PlanEntry,
  type PlanTarget,
  rescope,
  targetWords,
} from '../rollout/plan'
import {type IsoDate, isStage, type Stage, STAGE_TITLES, STAGES} from '../rollout/stages'
import {Label} from './surface'

const ENDPOINT = '/__studio-design/rollout'

let canWrite: Promise<boolean> | null = null

/** Whether this studio can write the plan: true only under `sanity dev`. */
function probe(): Promise<boolean> {
  canWrite ??= fetch(ENDPOINT)
    .then(async (r) => r.ok && ((await r.json()) as {ok?: boolean}).ok === true)
    .catch(() => false)
  return canWrite
}

export function useCanWritePlan(): boolean | null {
  const [can, setCan] = useState<boolean | null>(null)
  useEffect(() => {
    let live = true
    void probe().then((value) => live && setCan(value))
    return () => {
      live = false
    }
  }, [])
  return can
}

type Change =
  | {option: string; entry: PlanEntry | null}
  | {milestone: string; value: Milestone | null}

/** Writes one change. Returns the problems, empty when written. The dev server then reloads the plan. */
async function write(change: Change): Promise<string[]> {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify(change),
    })
    if (res.ok) {
      // Vite reloads the page when plan.json changes; reload anyway if it has not after a moment.
      setTimeout(() => window.location.reload(), 1500)
      return []
    }
    return ((await res.json()) as {problems?: string[]}).problems ?? [`HTTP ${res.status}`]
  } catch (error) {
    return [String(error)]
  }
}

const NOT_YET = ''
const stop = (e: {stopPropagation: () => void}) => e.stopPropagation()

function targetValue(target: PlanTarget | undefined): string {
  if (!target) return ''
  return 'milestone' in target ? `m:${target.milestone}` : `s:${target.stage}`
}

/** The panel under a card: stage now, next target, a note. */
export function RescopePanel(props: {card: CatalogCard; onClose: () => void}) {
  const key = props.card.planKey!
  const entry = PLAN.options[key]
  const can = useCanWritePlan()
  const [stage, setStage] = useState<string>(entry?.stage ?? NOT_YET)
  const [target, setTarget] = useState<string>(targetValue(entry?.target))
  const [when, setWhen] = useState<string>(
    entry?.target && !('milestone' in entry.target) ? (entry.target.when ?? '') : '',
  )
  const [note, setNote] = useState('')
  const [problems, setProblems] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  const nextStage = isStage(stage) ? stage : null
  const back = movesBack(entry, nextStage)
  const planTarget = (): PlanTarget | null => {
    if (target.startsWith('m:')) return {milestone: target.slice(2)}
    if (target.startsWith('s:'))
      return {stage: target.slice(2) as Stage, ...(when ? {when: when as IsoDate} : {})}
    return null
  }

  const save = async () => {
    if (back && !note.trim()) {
      setProblems(['Moving back down the ladder needs a note: say why.'])
      return
    }
    setSaving(true)
    const next = rescope(entry, {stage: nextStage, target: planTarget(), note})
    const result = await write({option: key, entry: next ?? null})
    setSaving(false)
    setProblems(result)
  }

  return (
    <Card
      border
      data-testid="rescope-panel"
      onClick={stop}
      onKeyDown={stop}
      padding={3}
      radius={2}
      style={{cursor: 'default'}}
      tone="transparent"
    >
      <Stack gap={3}>
        <Flex align="center">
          <Box flex={1}>
            <Label>{`Rescope · ${key}`}</Label>
          </Box>
          <Button fontSize={1} mode="bleed" onClick={props.onClose} padding={2} text="Close" />
        </Flex>
        {can === false ? (
          <Text muted size={1}>
            Rescope in the local studio (pnpm dev): it writes kit/rollout/plan.json, which you
            commit and land. This studio only reads it.
          </Text>
        ) : null}
        <Stack gap={2}>
          <Text size={1} weight="medium">
            Now
          </Text>
          <Select
            data-testid="rescope-stage"
            disabled={!can}
            fontSize={1}
            onChange={(e) => setStage(e.currentTarget.value)}
            value={stage}
          >
            <option value={NOT_YET}>Not rolled out to anyone</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_TITLES[s]}
              </option>
            ))}
          </Select>
        </Stack>
        <Stack gap={2}>
          <Text size={1} weight="medium">
            Next
          </Text>
          <Select
            data-testid="rescope-target"
            disabled={!can}
            fontSize={1}
            onChange={(e) => setTarget(e.currentTarget.value)}
            value={target}
          >
            <option value="">No target</option>
            <optgroup label="Milestones">
              {milestoneList().map((m) => (
                <option key={m.id} value={`m:${m.id}`}>
                  {targetWords({milestone: m.id})}
                </option>
              ))}
            </optgroup>
            <optgroup label="A stage, own date">
              {STAGES.map((s) => (
                <option key={s} value={`s:${s}`}>
                  {STAGE_TITLES[s]}
                </option>
              ))}
            </optgroup>
          </Select>
          {target.startsWith('s:') ? (
            <TextInput
              disabled={!can}
              fontSize={1}
              onChange={(e) => setWhen(e.currentTarget.value)}
              type="date"
              value={when}
            />
          ) : null}
        </Stack>
        <Stack gap={2}>
          <Text size={1} weight="medium">
            Note{back ? ' (needed: this moves back)' : ', kept in the history'}
          </Text>
          <TextInput
            data-testid="rescope-note"
            disabled={!can}
            fontSize={1}
            onChange={(e) => setNote(e.currentTarget.value)}
            value={note}
          />
        </Stack>
        {entry?.history.length ? (
          <Text muted size={0}>
            History:{' '}
            {entry.history
              .map((h) => `${h.date} ${STAGE_TITLES[h.stage]}${h.note ? ` (${h.note})` : ''}`)
              .join(' · ')}
          </Text>
        ) : null}
        {problems.length ? (
          <Card padding={2} radius={2} tone="critical">
            <Stack gap={1}>
              {problems.map((p) => (
                <Text key={p} size={1}>
                  {p}
                </Text>
              ))}
            </Stack>
          </Card>
        ) : null}
        <Flex gap={2} justify="flex-end">
          <Button
            data-testid="rescope-save"
            disabled={!can || saving}
            fontSize={1}
            onClick={save}
            text={saving ? 'Saving' : 'Save'}
            tone="primary"
          />
        </Flex>
      </Stack>
    </Card>
  )
}

const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** One milestone's row in Settings: title, stage, date. */
function MilestoneRow(props: {id: string | null; milestone: Milestone; canWrite: boolean}) {
  const [title, setTitle] = useState(props.milestone.title)
  const [stage, setStage] = useState<Stage>(props.milestone.stage)
  const [when, setWhen] = useState<string>(props.milestone.when ?? '')
  const [problems, setProblems] = useState<string[]>([])
  const id = props.id ?? slug(title)
  const changed =
    props.id === null ||
    title !== props.milestone.title ||
    stage !== props.milestone.stage ||
    when !== (props.milestone.when ?? '')
  const value: Milestone = {title, stage, ...(when ? {when: when as IsoDate} : {})}

  return (
    <Stack gap={2} data-testid="milestone-row">
      <TextInput
        disabled={!props.canWrite}
        fontSize={1}
        onChange={(e) => setTitle(e.currentTarget.value)}
        placeholder="Name, e.g. Releases GA"
        value={title}
      />
      <Flex gap={2}>
        <Box flex={1}>
          <Select
            disabled={!props.canWrite}
            fontSize={1}
            onChange={(e) => setStage(e.currentTarget.value as Stage)}
            value={stage}
          >
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_TITLES[s]}
              </option>
            ))}
          </Select>
        </Box>
        <Box flex={1}>
          <TextInput
            disabled={!props.canWrite}
            fontSize={1}
            onChange={(e) => setWhen(e.currentTarget.value)}
            type="date"
            value={when}
          />
        </Box>
      </Flex>
      {props.canWrite ? (
        <Flex gap={2} justify="flex-end">
          {props.id ? (
            <Button
              fontSize={1}
              mode="bleed"
              onClick={async () => setProblems(await write({milestone: props.id!, value: null}))}
              padding={2}
              text="Remove"
              tone="critical"
            />
          ) : null}
          <Button
            disabled={!changed || !title.trim()}
            fontSize={1}
            mode="ghost"
            onClick={async () => setProblems(await write({milestone: id, value}))}
            padding={2}
            text={props.id ? 'Save' : 'Add'}
          />
        </Flex>
      ) : null}
      {problems.map((p) => (
        <Text key={p} size={0} style={{color: 'var(--card-badge-critical-dot-color)'}}>
          {p}
        </Text>
      ))}
    </Stack>
  )
}

/** Settings: the shared milestones. Moving a date here moves every option aiming at it. */
export function MilestonesEditor() {
  const can = useCanWritePlan() === true
  const uses = (id: string) =>
    Object.values(PLAN.options).filter(
      (e) => e.target && 'milestone' in e.target && e.target.milestone === id,
    ).length
  return (
    <Stack gap={3} data-testid="milestones">
      <Label>Milestones</Label>
      <Text muted size={0}>
        Shared targets. An option aims at a milestone, so moving its date here moves every option
        aiming at it.
        {can ? '' : ' Edit them in the local studio (pnpm dev).'}
      </Text>
      {milestoneList().map((m) => (
        <Stack gap={1} key={m.id}>
          <Text muted size={0}>
            {m.id} · {uses(m.id)} option{uses(m.id) === 1 ? '' : 's'}
          </Text>
          <MilestoneRow canWrite={can} id={m.id} milestone={m} />
        </Stack>
      ))}
      {can ? <MilestoneRow canWrite id={null} milestone={{title: '', stage: 'open-beta'}} /> : null}
    </Stack>
  )
}
