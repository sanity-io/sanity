// The Preset row, ported from the old studio's PresetBar: a pill that names the active preset (and
// says when the selection differs from it), previous and next ([ and ] step too), Save as…,
// Update, and a picker with Shared (Baseline, Picked) and Mine (this browser) presets.

import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {TrashIcon} from '@sanity/icons/Trash'
import {Box, Button, Card, Flex, Stack, Text, TextInput} from '@sanity/ui'
import {useEffect, useRef, useState} from 'react'

import {
  applyPreset,
  deletePreset,
  type Preset,
  savePresetAs,
  stepPreset,
  updatePreset,
  usePresetState,
} from './presets'
import {Label} from './surface'

const PURPLE = 'var(--card-badge-suggest-dot-color)'

/** The variant diamond, drawn small. */
function Diamond() {
  return (
    <svg aria-hidden="true" height={12} viewBox="0 0 12 12" width={12}>
      <path
        d="M6 1 11 6 6 11 1 6Z"
        fill={PURPLE}
        fillOpacity={0.35}
        stroke={PURPLE}
        strokeWidth={1}
      />
    </svg>
  )
}

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)
}

function PresetRow(props: {preset: Preset; active: boolean; onPick: () => void}) {
  const {preset, active, onPick} = props
  return (
    <Flex align="center" gap={1}>
      <Box flex={1}>
        <Card
          as="button"
          data-testid={`preset-${preset.id}`}
          onClick={onPick}
          padding={2}
          radius={2}
          selected={active}
          style={{cursor: 'pointer', textAlign: 'left', width: '100%', border: 0}}
        >
          <Flex align="center" gap={2} style={{minHeight: 24}}>
            <Box flex={1}>
              <Text size={1} textOverflow="ellipsis" style={{color: 'var(--card-fg-color)'}}>
                {preset.name}
              </Text>
            </Box>
            <Text size={0} style={{color: 'var(--card-muted-fg-color)'}}>
              {presetSummary(preset)}
            </Text>
          </Flex>
        </Card>
      </Box>
      {preset.mine ? (
        <Button
          aria-label={`Delete ${preset.name}`}
          icon={TrashIcon}
          mode="bleed"
          onClick={() => deletePreset(preset.id)}
          padding={2}
          title={`Delete ${preset.name}`}
        />
      ) : null}
    </Flex>
  )
}

/** "3 rows changed", "every row on Today". */
function presetSummary(preset: Preset): string {
  const design = new URLSearchParams(preset.search.replace(/^\?/, '')).get('design')
  const n = design ? design.split(',').length : 0
  return n === 0 ? 'every row on Today' : `${n} ${n === 1 ? 'row' : 'rows'} changed`
}

export function PresetBar() {
  const {active, modified, presets} = usePresetState()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const root = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target) || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === '[') stepPreset(-1)
      else if (event.key === ']') stepPreset(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onDown = (event: PointerEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown, true)
    return () => document.removeEventListener('pointerdown', onDown, true)
  }, [open])

  const close = () => {
    setOpen(false)
    setQuery('')
  }
  const startSave = () => {
    close()
    setName('')
    setError(null)
    setSaving(true)
  }
  const doSave = () => {
    const problem = savePresetAs(name)
    if (problem) setError(problem)
    else setSaving(false)
  }
  const matches = (preset: Preset) => preset.name.toLowerCase().includes(query.trim().toLowerCase())
  const shared = presets.filter((p) => !p.mine && matches(p))
  const mine = presets.filter((p) => p.mine && matches(p))

  return (
    <Flex align="center" data-testid="preset-bar" gap={2} ref={root} style={{position: 'relative'}}>
      <Label>Preset</Label>
      {saving ? (
        <Flex align="center" gap={2}>
          <TextInput
            autoFocus
            fontSize={1}
            onChange={(event) => {
              setName(event.currentTarget.value)
              setError(null)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') doSave()
              if (event.key === 'Escape') {
                event.stopPropagation()
                setSaving(false)
              }
            }}
            padding={2}
            placeholder="Name this preset"
            style={{width: 220}}
            value={name}
          />
          <Button fontSize={1} onClick={doSave} padding={2} text="Save" tone="primary" />
          <Button
            fontSize={1}
            mode="bleed"
            onClick={() => setSaving(false)}
            padding={2}
            text="Cancel"
          />
          {error ? (
            <Text size={0} style={{color: 'var(--card-badge-critical-dot-color)'}}>
              {error}
            </Text>
          ) : null}
        </Flex>
      ) : (
        <>
          <Button
            aria-label="Previous preset"
            fontSize={1}
            mode="bleed"
            onClick={() => stepPreset(-1)}
            padding={2}
            style={{height: 25, width: 25}}
            text="‹"
            title="Previous preset ([)"
          />
          <Button
            aria-expanded={open}
            data-testid="preset-pill"
            fontSize={1}
            iconRight={ChevronDownIcon}
            mode="ghost"
            onClick={() => setOpen((v) => !v)}
            padding={2}
            radius="full"
            style={{height: 25}}
            text={
              <Flex align="center" gap={2}>
                <Diamond />
                <span>{active.name}</span>
                {modified ? (
                  <span style={{alignItems: 'center', display: 'inline-flex', gap: 4}}>
                    <span
                      style={{
                        background: 'var(--card-badge-caution-dot-color)',
                        borderRadius: '50%',
                        height: 6,
                        width: 6,
                      }}
                    />
                    <span style={{opacity: 0.7}}>modified</span>
                  </span>
                ) : null}
              </Flex>
            }
          />
          <Button
            aria-label="Next preset"
            fontSize={1}
            mode="bleed"
            onClick={() => stepPreset(1)}
            padding={2}
            style={{height: 25, width: 25}}
            text="›"
            title="Next preset (])"
          />
          <Box flex={1} />
          <Button fontSize={1} mode="bleed" onClick={startSave} padding={2} text="Save as…" />
          <Button
            disabled={!modified || !active.mine}
            fontSize={1}
            mode="bleed"
            onClick={updatePreset}
            padding={2}
            text="Update"
            title={
              !active.mine
                ? 'Baseline and Picked come from the registry; use Save as…'
                : modified
                  ? `Overwrite "${active.name}" with this setup`
                  : 'Nothing to update: the setup matches the preset'
            }
          />
        </>
      )}

      {open ? (
        <Card
          border
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              close()
            }
          }}
          radius={3}
          shadow={3}
          style={{
            left: 56,
            maxHeight: 340,
            overflow: 'auto',
            position: 'absolute',
            top: 32,
            width: 340,
            zIndex: 6,
          }}
        >
          <Stack gap={2} padding={2}>
            <TextInput
              autoFocus
              fontSize={1}
              onChange={(event) => setQuery(event.currentTarget.value)}
              padding={2}
              placeholder="Find a preset"
              value={query}
            />
            {shared.length ? (
              <Stack gap={1}>
                <Box paddingX={2}>
                  <Label>Shared</Label>
                </Box>
                {shared.map((preset) => (
                  <PresetRow
                    active={preset.id === active.id}
                    key={preset.id}
                    onPick={() => {
                      applyPreset(preset.id)
                      close()
                    }}
                    preset={preset}
                  />
                ))}
              </Stack>
            ) : null}
            <Stack gap={1}>
              <Box paddingX={2}>
                <Label>Mine</Label>
              </Box>
              {mine.length ? (
                mine.map((preset) => (
                  <PresetRow
                    active={preset.id === active.id}
                    key={preset.id}
                    onPick={() => {
                      applyPreset(preset.id)
                      close()
                    }}
                    preset={preset}
                  />
                ))
              ) : (
                <Box paddingX={2} paddingY={1}>
                  <Text muted size={1}>
                    None saved in this browser yet. Save as… names this setup.
                  </Text>
                </Box>
              )}
            </Stack>
          </Stack>
        </Card>
      ) : null}
    </Flex>
  )
}
