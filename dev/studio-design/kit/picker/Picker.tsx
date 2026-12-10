// The Design options window, ported from the old Variants 2.0 design studio
// (design-options/DesignOptions.tsx): a floating window you can drag by its title band and resize
// from its corner, with dock, minimise and close; a preset bar and a summary line; the catalog
// (rail and cards); and a footer. Minimised, it is the draggable pill "Design options · N changed".
//
// What changed for this studio: the title band switches projects (All, Personalization,
// Localization); Settings holds the view (Catalog or Layers) and the theme; the footer's "Show
// lineage options" replaces "See retired options", since nothing is retired here. The window docks
// at the bottom right, above the pill, because the bottom left holds the build stamp.

import {ArrowDownIcon} from '@sanity/icons/ArrowDown'
import {CloseIcon} from '@sanity/icons/Close'
import {CogIcon} from '@sanity/icons/Cog'
import {CopyIcon} from '@sanity/icons/Copy'
import {DragHandleIcon} from '@sanity/icons/DragHandle'
import {EyeClosedIcon} from '@sanity/icons/EyeClosed'
import {EyeOpenIcon} from '@sanity/icons/EyeOpen'
import {LaunchIcon} from '@sanity/icons/Launch'
import {LinkIcon} from '@sanity/icons/Link'
import {RemoveIcon} from '@sanity/icons/Remove'
import {Box, Button, Card, Flex, LayerProvider, Stack, Text} from '@sanity/ui'
import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  useColorSchemeInternalValue,
  useColorSchemeSetValue,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import {CATALOG, catalogCounts} from '../catalog/catalog'
import {PROJECT_ORDER, PROJECTS, type ProjectKey} from '../options/define'
import {ROWS} from '../options/registry'
import {changedRows} from '../options/selection'
import {applyBaseline, linkToSetup, useSelection} from '../options/store'
import {STAGE_AUDIENCE, STAGE_TITLES, STAGES} from '../rollout/stages'
import {BuildStamp} from '../stamp/BuildStamp'
import {appliedKey, Focused, scopeRows} from './Focused'
import {ExternalWindow, openExternalWindow, useWindowWidth} from './popout'
import {PresetBar} from './PresetBar'
import {MilestonesEditor} from './Rescope'
import {Stacked} from './Stacked'
import {FooterAction, Label, Segmented, StatusDot, SURFACE} from './surface'

type Scope = 'all' | ProjectKey
type View = 'catalog' | 'layers'

const STORAGE = 'studio-design.window'
const MODE_KEY = 'studio-design.panel'
const LAUNCHER_KEY = 'studio-design.launcher'
/** As the old panel opened: most of the screen, so three drawn cards fit side by side. */
const defaultSize = () => ({
  w: Math.min(1400, Math.round(window.innerWidth * 0.72)),
  h: Math.min(1000, Math.round(window.innerHeight * 0.75)),
})
const MIN_SIZE = {w: 560, h: 400}
/** The pill sits above the document footer, so the document's actions stay reachable. */
const PILL_BOTTOM = 60

type Rect = {x: number; y: number; w: number; h: number}

function clampRect(r: Rect): Rect {
  const w = Math.min(Math.max(r.w, MIN_SIZE.w), window.innerWidth - 8)
  const h = Math.min(Math.max(r.h, MIN_SIZE.h), window.innerHeight - 8)
  return {
    w,
    h,
    x: Math.min(Math.max(r.x, 0), window.innerWidth - w),
    y: Math.min(Math.max(r.y, 0), window.innerHeight - h),
  }
}

/** Bottom right, just above the pill. */
function dockedRect(): Rect {
  const size = defaultSize()
  return clampRect({
    ...size,
    x: window.innerWidth - size.w - 16,
    y: window.innerHeight - size.h - PILL_BOTTOM - 33 - 8,
  })
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function writeJson(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be blocked: not remembered this time.
  }
}

type PanelMode = 'open' | 'closed' | 'popped'

// While the page unloads, the popped-out window closes too and reports it: that close must not be
// remembered as a choice, so a refresh can offer the pop-out again.
let unloading = false
if (typeof window !== 'undefined') window.addEventListener('pagehide', () => (unloading = true))
function saveMode(mode: PanelMode) {
  if (!unloading) writeJson(MODE_KEY, mode)
}

/** Mounted once per studio through the kit plugin's layout. */
export function DesignLayer() {
  const [open, setOpenState] = useState(() => readJson<string>(MODE_KEY) === 'open')
  const [hidden, setHidden] = useState(false)
  const [scope, setScope] = useState<Scope>('all')
  const [external, setExternal] = useState<Window | null>(null)
  // After a refresh that closed the pop-out, offer it again: browsers open a window only from a click.
  const [offerPopOut, setOfferPopOut] = useState(() => readJson<string>(MODE_KEY) === 'popped')
  const pill = useRef<HTMLButtonElement | null>(null)
  const setOpen = (value: boolean) => {
    setOpenState(value)
    saveMode(value ? 'open' : 'closed')
    if (value) setOfferPopOut(false)
  }

  const popOut = async (size: {w: number; h: number}) => {
    const win = await openExternalWindow(size)
    setOfferPopOut(false)
    if (!win) return
    setExternal(win)
    setOpenState(false)
    saveMode('popped')
  }
  const bringBack = useCallback(() => {
    setExternal(null)
    setOpenState(true)
    saveMode('open')
  }, [])

  return (
    <>
      <BuildStamp />
      {hidden ? null : (
        <>
          {external ? (
            <ExternalWindow onBack={bringBack} win={external}>
              <PoppedWindow
                onBack={() => {
                  external.close()
                  bringBack()
                }}
                onHide={() => {
                  external.close()
                  setExternal(null)
                  setHidden(true)
                }}
                onScope={setScope}
                scope={scope}
                win={external}
              />
            </ExternalWindow>
          ) : null}
          {open && !external ? (
            <DesignWindow
              onClose={() => {
                setOpen(false)
                pill.current?.focus()
              }}
              onHide={() => setHidden(true)}
              onPopOut={(size) => void popOut(size)}
              onScope={setScope}
              scope={scope}
            />
          ) : null}
          <Launcher
            buttonRef={pill}
            extra={
              offerPopOut && !external ? (
                <Card radius={2} shadow={2}>
                  <Button
                    data-testid="pop-out-again"
                    fontSize={1}
                    icon={LaunchIcon}
                    mode="bleed"
                    onClick={() => {
                      const saved = readJson<Rect>(STORAGE)
                      void popOut(saved ?? defaultSize())
                    }}
                    padding={2}
                    text="Pop out again"
                    title="The refresh closed the popped-out window; one click opens it again"
                  />
                </Card>
              ) : null
            }
            onToggle={() => (external ? external.focus() : setOpen(!open))}
            open={open || external !== null}
          />
        </>
      )}
    </>
  )
}

/** The window's content when it is popped out: a title band with the project switch and Bring back. */
function PoppedWindow(props: {
  win: Window
  scope: Scope
  onScope: (scope: Scope) => void
  onBack: () => void
  onHide: () => void
}) {
  const {win, scope, onScope, onBack, onHide} = props
  const width = useWindowWidth(win)
  const projects = PROJECT_ORDER.filter((p) => CATALOG.some((r) => r.project === p))
  return (
    <div
      style={{background: SURFACE.window, display: 'flex', flexDirection: 'column', height: '100%'}}
    >
      <Flex align="center" gap={2} padding={2} style={SURFACE.band}>
        <Text size={1} weight="medium">
          Design options
        </Text>
        <Box flex={1} />
        <Segmented<Scope>
          ariaLabel="Project"
          onChange={onScope}
          options={[
            {value: 'all', label: 'All', title: 'Every project'},
            ...projects.map((p) => ({value: p as Scope, label: PROJECTS[p].title})),
          ]}
          testId="scope"
          value={scope}
        />
        <Box flex={1} />
        <Button
          data-testid="bring-back"
          fontSize={1}
          mode="bleed"
          onClick={onBack}
          padding={2}
          text="Bring back"
          title="Return the window to the studio page"
        />
      </Flex>
      <WindowBody iconOnly={width < 900} onHide={onHide} scope={scope} />
    </div>
  )
}

/** The minimised window: a pill you can drag by its grip (double-click the grip to put it back). */
function Launcher(props: {
  open: boolean
  onToggle: () => void
  buttonRef: React.RefObject<HTMLButtonElement | null>
  extra?: React.ReactNode
}) {
  const selection = useSelection()
  const changed = changedRows(selection, ROWS).length
  const label = changed > 0 ? `Design options · ${changed} changed` : 'Design options'
  const [pos, setPos] = useState<{x: number; y: number} | null>(() => {
    const saved = readJson<{x: number; y: number}>(LAUNCHER_KEY)
    return saved
      ? {
          x: Math.min(Math.max(saved.x, 0), window.innerWidth - 240),
          y: Math.min(Math.max(saved.y, 0), window.innerHeight - 41),
        }
      : null
  })
  const drag = useRef<{dx: number; dy: number} | null>(null)
  const box = useRef<HTMLDivElement | null>(null)
  const clamp = (x: number, y: number) => ({
    x: Math.min(Math.max(x, 0), window.innerWidth - (box.current?.offsetWidth ?? 120)),
    y: Math.min(Math.max(y, 0), window.innerHeight - (box.current?.offsetHeight ?? 33)),
  })
  const save = (next: {x: number; y: number} | null) => {
    setPos(next)
    writeJson(LAUNCHER_KEY, next)
  }
  return (
    <div
      data-testid="launcher-pill"
      ref={box}
      style={{
        alignItems: 'center',
        display: 'flex',
        gap: 2,
        position: 'fixed',
        zIndex: 1000000,
        ...(pos ? {left: pos.x, top: pos.y} : {bottom: PILL_BOTTOM, right: 16}),
      }}
    >
      <div
        aria-label="Drag handle"
        onDoubleClick={() => save(null)}
        onPointerDown={(event) => {
          const rect = box.current!.getBoundingClientRect()
          drag.current = {dx: event.clientX - rect.left, dy: event.clientY - rect.top}
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (drag.current)
            setPos(clamp(event.clientX - drag.current.dx, event.clientY - drag.current.dy))
        }}
        onPointerUp={(event) => {
          if (!drag.current) return
          const next = clamp(event.clientX - drag.current.dx, event.clientY - drag.current.dy)
          drag.current = null
          save(next)
        }}
        role="button"
        style={{
          background: 'var(--card-bg-color)',
          border: '1px solid var(--card-border-color)',
          borderRadius: 4,
          cursor: 'grab',
          height: 33,
          touchAction: 'none',
          width: 14,
        }}
        tabIndex={-1}
        title="Drag to move; double-click to reset"
      >
        <span
          aria-hidden
          style={{
            color: 'var(--card-muted-fg-color)',
            display: 'block',
            fontSize: 10,
            lineHeight: '31px',
            textAlign: 'center',
          }}
        >
          ⋮
        </span>
      </div>
      <Card radius={2} shadow={2}>
        <Button
          aria-expanded={props.open}
          aria-label="Design options"
          fontSize={1}
          icon={
            <span style={{alignItems: 'center', display: 'flex', height: 17}}>
              <StatusDot
                color={changed > 0 ? 'caution' : 'positive'}
                title={changed > 0 ? 'Some rows differ from Today' : 'Every row on Today'}
              />
            </span>
          }
          mode="bleed"
          onClick={props.onToggle}
          padding={2}
          ref={props.buttonRef}
          text={label}
        />
      </Card>
      {props.extra}
    </div>
  )
}

function DesignWindow(props: {
  scope: Scope
  onScope: (scope: Scope) => void
  onClose: () => void
  onHide: () => void
  onPopOut: (size: {w: number; h: number}) => void
}) {
  const {scope, onScope, onClose, onHide, onPopOut} = props
  const [rect, setRect] = useState<Rect>(() => {
    const saved = readJson<Rect>(STORAGE)
    return saved ? clampRect(saved) : dockedRect()
  })
  const rectRef = useRef(rect)
  useLayoutEffect(() => {
    rectRef.current = rect
  })
  const frame = useRef<HTMLDivElement | null>(null)
  const drag = useRef<{dx: number; dy: number} | null>(null)

  const save = useCallback((next: Rect) => {
    setRect(next)
    writeJson(STORAGE, next)
  }, [])

  useEffect(() => {
    const onResize = () => setRect((r) => clampRect(r))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Remember a resize: the native corner handle changes the element's size, not this state.
  useEffect(() => {
    const el = frame.current
    if (!el) return undefined
    const observer = new ResizeObserver(() => {
      const w = Math.round(el.offsetWidth)
      const h = Math.round(el.offsetHeight)
      if (w !== rectRef.current.w || h !== rectRef.current.h)
        save(clampRect({...rectRef.current, w, h}))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [save])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return
    drag.current = {dx: event.clientX - rect.x, dy: event.clientY - rect.y}
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    setRect(
      clampRect({
        ...rectRef.current,
        x: event.clientX - drag.current.dx,
        y: event.clientY - drag.current.dy,
      }),
    )
  }
  const onPointerUp = () => {
    if (!drag.current) return
    drag.current = null
    save(rectRef.current)
  }
  const onTitleKey = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 64 : 16
    const move: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const delta = move[event.key]
    if (!delta) return
    event.preventDefault()
    save(clampRect({...rect, x: rect.x + delta[0], y: rect.y + delta[1]}))
  }

  const projects = PROJECT_ORDER.filter((p) => CATALOG.some((r) => r.project === p))
  const iconBtn = {height: 25, width: 25}

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape minimises the window from anywhere inside it
    <div
      aria-label="Design options"
      data-testid="picker-window"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          onClose()
        }
      }}
      ref={frame}
      role="dialog"
      style={{
        height: rect.h,
        left: rect.x,
        maxHeight: window.innerHeight - 8,
        maxWidth: window.innerWidth - 8,
        minHeight: MIN_SIZE.h,
        minWidth: MIN_SIZE.w,
        overflow: 'hidden',
        position: 'fixed',
        resize: 'both',
        top: rect.y,
        width: rect.w,
        zIndex: 1000000,
      }}
    >
      <Card
        border
        radius={3}
        shadow={3}
        style={{
          background: SURFACE.window,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        <Flex
          align="center"
          gap={2}
          onKeyDown={onTitleKey}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          padding={2}
          style={{...SURFACE.band, cursor: 'grab', touchAction: 'none', userSelect: 'none'}}
          tabIndex={0}
        >
          <Text muted size={1}>
            <DragHandleIcon />
          </Text>
          <Text size={1} weight="medium">
            Design options
          </Text>
          <Box flex={1} />
          <Segmented<Scope>
            ariaLabel="Project"
            onChange={onScope}
            options={[
              {value: 'all', label: 'All', title: 'Every project'},
              ...projects.map((p) => ({value: p as Scope, label: PROJECTS[p].title})),
            ]}
            testId="scope"
            value={scope}
          />
          <Box flex={1} />
          <Button
            aria-label="Pop out"
            data-testid="pop-out"
            icon={LaunchIcon}
            mode="bleed"
            onClick={() => onPopOut({w: rect.w, h: rect.h})}
            padding={2}
            style={iconBtn}
            title="Pop out: open in its own window, to move it to another screen"
          />
          <Button
            aria-label="Dock"
            icon={ArrowDownIcon}
            mode="bleed"
            onClick={() => save(dockedRect())}
            padding={2}
            style={iconBtn}
            title="Dock: back to the bottom right"
          />
          <Button
            aria-label="Minimise"
            icon={RemoveIcon}
            mode="bleed"
            onClick={onClose}
            padding={2}
            style={iconBtn}
            title="Minimise (Esc)"
          />
          <Button
            aria-label="Close"
            icon={CloseIcon}
            mode="bleed"
            onClick={onClose}
            padding={2}
            style={iconBtn}
          />
        </Flex>

        {/* The window floats at z-index 1000000; its menus open above it. */}
        <LayerProvider zOffset={1000001}>
          <WindowBody iconOnly={rect.w < 900} onHide={onHide} scope={scope} />
        </LayerProvider>
      </Card>
    </div>
  )
}

function ThemeControl() {
  const scheme = useColorSchemeInternalValue()
  const setScheme = useColorSchemeSetValue()
  return (
    <Segmented
      ariaLabel="Theme"
      onChange={(value) => (setScheme ? setScheme(value) : undefined)}
      options={[
        {value: 'light', label: 'Light'},
        {value: 'dark', label: 'Dark'},
        {value: 'system', label: 'System', title: 'Follow the system appearance'},
      ]}
      value={scheme}
    />
  )
}

function WindowBody(props: {scope: Scope; iconOnly: boolean; onHide: () => void}) {
  const {scope, iconOnly, onHide} = props
  const selection = useSelection()
  const [view, setView] = useState<View>('catalog')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [showLineage, setShowLineage] = useState(false)
  const [copied, setCopied] = useState(false)
  const rows = scopeRows(CATALOG, scope)
  const counts = catalogCounts(rows)
  const changed = rows.filter((r) => appliedKey(r, selection) !== 'today').length
  const anyChanged = changedRows(selection, ROWS).length > 0

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(linkToSetup())
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard can be blocked.
    }
  }

  const summary = [
    scope === 'all' ? 'All projects' : PROJECTS[scope].title,
    `${counts.rows} rows`,
    `${counts.live} live`,
    `${counts.archive} old studio`,
    `${counts.future} future`,
    `${changed} changed`,
  ].join(' · ')

  return (
    <>
      <Box padding={3}>
        <Stack gap={3}>
          <PresetBar />
          <div style={{position: 'relative'}}>
            <Flex align="center" gap={3}>
              <Text data-testid="settings-summary" muted size={1} style={{flex: 1}}>
                {view === 'layers' ? `Layers · live options only · ${changed} changed` : summary}
              </Text>
              <Button
                aria-expanded={settingsOpen}
                data-testid="settings-button"
                fontSize={1}
                icon={CogIcon}
                mode="ghost"
                onClick={() => setSettingsOpen((v) => !v)}
                padding={2}
                selected={settingsOpen}
                style={{height: 25}}
                text="Settings"
              />
            </Flex>
            {settingsOpen ? (
              <Card
                border
                data-testid="settings-popover"
                padding={3}
                radius={3}
                shadow={3}
                style={{position: 'absolute', right: 0, top: 33, width: 360, zIndex: 5}}
              >
                <Stack gap={4}>
                  <Stack gap={2}>
                    <Label>View</Label>
                    <Segmented<View>
                      ariaLabel="View"
                      onChange={setView}
                      options={[
                        {
                          value: 'catalog',
                          label: 'Catalog',
                          title: 'Every row, every option, with drawings',
                        },
                        {
                          value: 'layers',
                          label: 'Layers',
                          title: 'Live options only, projects as layers, with clash lines',
                        },
                      ]}
                      testId="view"
                      value={view}
                    />
                  </Stack>
                  <Stack gap={2}>
                    <Label>Theme</Label>
                    <ThemeControl />
                  </Stack>
                  <Stack gap={2} data-testid="stage-legend">
                    <Label>Rollout stages</Label>
                    <Text muted size={0}>
                      Who gets an option, the same ladder for every project. An option can skip
                      stages; going back needs a note; GA needs it Shipped. Each stage is also a
                      preset: the studio as that audience sees it today.
                    </Text>
                    <Stack as="ol" gap={2} style={{margin: 0, paddingLeft: 18}}>
                      {STAGES.map((stage) => (
                        <li key={stage}>
                          <Text size={0}>
                            <strong>{STAGE_TITLES[stage]}</strong>: {STAGE_AUDIENCE[stage]}
                          </Text>
                        </li>
                      ))}
                    </Stack>
                  </Stack>
                  <MilestonesEditor />
                </Stack>
              </Card>
            ) : null}
          </div>
        </Stack>
      </Box>

      {view === 'layers' ? (
        <Box
          flex={1}
          style={{minHeight: 0, overflow: 'auto', display: 'flex', flexDirection: 'column'}}
        >
          <Stacked rows={ROWS} />
        </Box>
      ) : (
        <Focused project={scope} rows={CATALOG} showLineage={showLineage} />
      )}

      <Box padding={2} style={SURFACE.footer}>
        <Flex align="center" gap={1}>
          <Button
            data-testid="reset-all"
            disabled={!anyChanged}
            fontSize={1}
            mode="bleed"
            onClick={applyBaseline}
            padding={2}
            style={{height: 33}}
            text="Reset all"
            title="Every row back to Today"
          />
          <Box flex={1} />
          <FooterAction
            icon={showLineage ? EyeClosedIcon : EyeOpenIcon}
            iconOnly={iconOnly}
            label={showLineage ? 'Fold lineage options' : 'Show lineage options'}
            onClick={() => setShowLineage((v) => !v)}
            selected={showLineage}
            testId="toggle-lineage"
          />
          <FooterAction
            icon={copied ? CopyIcon : LinkIcon}
            iconOnly={iconOnly}
            label={copied ? 'Copied' : 'Copy link'}
            onClick={() => void copy()}
          />
          <FooterAction
            icon={EyeClosedIcon}
            iconOnly={iconOnly}
            label="Hide until refresh"
            onClick={onHide}
          />
        </Flex>
      </Box>
    </>
  )
}
