// The option picker: a window docked at the right edge, with a scope switch (one project or All
// projects), a setup bar, and the Focused or Stacked view. Closed, it is a launcher pill that says
// what is in force.

import {CloseIcon} from '@sanity/icons/Close'
import {LinkIcon} from '@sanity/icons/Link'
import {Box, Button, Card, Flex, Inline, Text, TextInput} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import {useState} from 'react'

import {CATALOG} from '../catalog/catalog'
import {PROJECT_ORDER, PROJECTS, type ProjectKey} from '../options/define'
import {ROWS} from '../options/registry'
import {changedRows, launcherLabel, pickedSetup, serializeSelection} from '../options/selection'
import {
  applyBaseline,
  applyPicked,
  applySetup,
  linkToSetup,
  listSetups,
  saveSetup,
  useSelection,
} from '../options/store'
import {BuildStamp} from '../stamp/BuildStamp'
import {Focused} from './Focused'
import {ProjectDot} from './parts'
import {Stacked} from './Stacked'

type Scope = 'all' | 'layers' | ProjectKey

/** Mounted once per studio through the kit plugin's layout. */
export function DesignLayer() {
  const [open, setOpen] = useState(false)
  const [scope, setScope] = useState<Scope>('all')

  return (
    <>
      <BuildStamp />
      {open ? (
        <PickerWindow scope={scope} onScope={setScope} onClose={() => setOpen(false)} />
      ) : (
        <Launcher onOpen={() => setOpen(true)} />
      )}
    </>
  )
}

function Launcher(props: {onOpen: () => void}) {
  const selection = useSelection()
  const label = launcherLabel(selection, ROWS)
  // Above the document footer, so its actions stay reachable.
  return (
    <Box style={{position: 'fixed', right: 16, bottom: 60, zIndex: 300}}>
      <Card radius={6} shadow={2} data-testid="launcher-pill">
        <Button
          mode="bleed"
          radius={6}
          padding={3}
          onClick={props.onOpen}
          title="Open the design options"
        >
          <Inline gap={2}>
            {label.projects.length === 0 ? (
              <span
                style={{
                  display: 'inline-block',
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  border: '1px solid var(--card-muted-fg-color)',
                }}
              />
            ) : (
              label.projects.map((p) => <ProjectDot key={p} project={p} />)
            )}
            <Text size={1} weight="medium">
              {label.text}
            </Text>
          </Inline>
        </Button>
      </Card>
    </Box>
  )
}

function setupName(search: string): string {
  if (search === serializeSelection({choices: {}, projects: [...PROJECT_ORDER], clashes: {}}))
    return 'Baseline'
  const picked = pickedSetup(ROWS)
  if (search === serializeSelection(picked)) return 'Picked'
  return listSetups().find((s) => s.search === search)?.name ?? 'Custom'
}

function PickerWindow(props: {scope: Scope; onScope: (s: Scope) => void; onClose: () => void}) {
  const {scope} = props
  const selection = useSelection()
  const toast = useToast()
  const projectsWithRows = PROJECT_ORDER.filter((p) => CATALOG.some((r) => r.project === p))
  const projectsWithout = PROJECT_ORDER.filter((p) => !projectsWithRows.includes(p))
  const search = serializeSelection(selection)
  const changed = changedRows(selection, ROWS).filter(
    (r) => scope === 'all' || scope === 'layers' || r.project === scope,
  )
  const setups = listSetups()
  const [naming, setNaming] = useState<string | null>(null)

  return (
    <Card
      shadow={4}
      radius={3}
      data-testid="picker-window"
      style={{
        position: 'fixed',
        top: 60,
        right: 12,
        bottom: 12,
        width: 'min(980px, calc(100vw - 24px))',
        zIndex: 300,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <Card borderBottom padding={2}>
        <Flex align="center" gap={1} wrap="wrap">
          <Button
            mode={scope === 'all' ? 'default' : 'bleed'}
            tone={scope === 'all' ? 'primary' : 'default'}
            fontSize={1}
            padding={2}
            text="All projects"
            onClick={() => props.onScope('all')}
            data-testid="scope-all"
          />
          {projectsWithRows.map((p) => (
            <Button
              key={p}
              mode={scope === p ? 'default' : 'bleed'}
              tone={scope === p ? 'primary' : 'default'}
              fontSize={1}
              padding={2}
              onClick={() => props.onScope(p)}
              data-testid={`scope-${p}`}
            >
              <Inline gap={2}>
                <ProjectDot project={p} />
                <Text size={1}>{PROJECTS[p].title}</Text>
              </Inline>
            </Button>
          ))}
          <Box flex={1} />
          <Button
            mode={scope === 'layers' ? 'default' : 'bleed'}
            tone={scope === 'layers' ? 'primary' : 'default'}
            fontSize={1}
            padding={2}
            text="Layers"
            title="Live options only, every project as a layer, with clash lines"
            onClick={() => props.onScope('layers')}
            data-testid="scope-layers"
          />
          {projectsWithout.length > 0 && (
            <Text size={0} muted title={projectsWithout.map((p) => PROJECTS[p].title).join(', ')}>
              {projectsWithout.length} more, no rows yet
            </Text>
          )}
          <Button mode="bleed" icon={CloseIcon} padding={2} onClick={props.onClose} title="Close" />
        </Flex>
      </Card>

      <Card borderBottom padding={2} tone="transparent" data-testid="setup-bar">
        <Flex align="center" gap={2} wrap="wrap">
          <Text size={1} weight="semibold" muted>
            Setup
          </Text>
          <Text size={1}>
            {scope === 'all'
              ? 'All projects'
              : scope === 'layers'
                ? 'Layers'
                : PROJECTS[scope].title}{' '}
            · {setupName(search)}{' '}
            <span style={{color: 'var(--card-muted-fg-color)'}}>{changed.length} changed</span>
          </Text>
          <Box flex={1} />
          <Button mode="ghost" fontSize={1} padding={2} text="Baseline" onClick={applyBaseline} />
          <Button mode="ghost" fontSize={1} padding={2} text="Picked" onClick={applyPicked} />
          {setups.map((s) => (
            <Button
              key={s.name}
              mode="bleed"
              fontSize={1}
              padding={2}
              text={s.name}
              onClick={() => applySetup(s)}
            />
          ))}
          {naming === null ? (
            <Button
              mode="ghost"
              fontSize={1}
              padding={2}
              text="Save"
              onClick={() => setNaming('')}
            />
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault()
                if (naming.trim()) saveSetup(naming.trim())
                setNaming(null)
              }}
            >
              <TextInput
                autoFocus
                fontSize={1}
                padding={2}
                placeholder="Name this setup, then Enter"
                value={naming}
                onChange={(event) => setNaming(event.currentTarget.value)}
                onBlur={() => setNaming(null)}
              />
            </form>
          )}
          <Button
            mode="ghost"
            fontSize={1}
            padding={2}
            icon={LinkIcon}
            text="Copy link"
            onClick={() => {
              void navigator.clipboard?.writeText(linkToSetup())
              toast.push({status: 'success', title: 'Link to this setup copied'})
            }}
          />
        </Flex>
      </Card>

      {scope === 'layers' ? <Stacked rows={ROWS} /> : <Focused project={scope} rows={CATALOG} />}
    </Card>
  )
}
