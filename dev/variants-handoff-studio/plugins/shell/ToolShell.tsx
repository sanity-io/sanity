// S-T1 · Tool shell and left sidebar (drafted by the Personalisation agent, reviewed by the Localisation agent).
// One shell for every use-case tool on the Variants stack: Localization (Growth and Enterprise) and Personalization
// (Enterprise). A tool hands it sections of views; the shell draws the left sidebar and routes `/<tool>/<view>`.
// Nothing here knows about a specific tool, so both tools look and move the same way.
import {Badge, Box, Card, Flex, Heading, Stack, Text} from '@sanity/ui'
import {type ComponentType, type ReactNode} from 'react'
import {useWorkspace} from 'sanity'
import {route, useRouter} from 'sanity/router'

/** When a view is planned to arrive (PLAN.md §2 horizons). */
export type Horizon = 'Open beta' | 'GA · 19 Mar' | '21 May' | '9 Jul'

export interface ToolView {
  /** The URL segment: `/personalization/<id>`. */
  id: string
  title: string
  /** The track this view belongs to, e.g. `P-T4`. The Figma file's page has the same name. */
  track: string
  /** One sentence: the question the view answers for the user. */
  question: string
  horizon: Horizon
  /** The view itself. Omit while it is only planned; the shell then shows a planned card. */
  component?: ComponentType
  /**
   * A badge beside the view in the sidebar, e.g. the plan that unlocks it ("Enterprise") when this plan only shows an
   * explanation. Planned views show their horizon instead when this is unset.
   */
  badge?: string
}

export interface ToolSection {
  title: string
  views: ToolView[]
}

/** The router every tool on the shell uses: `/` (the first view) and `/:view`. */
export const toolShellRouter = route.create('/', [route.create('/:view', [route.create('/:item')])])

/** Where a tool is: its view, and optionally one item in it (a locale, a test). `/tool/:view/:item`. */
export interface ToolLocation {
  view?: string
  item?: string
}

/**
 * The item a view was opened on, e.g. `de-AT` for `/localization/preview/de-AT`. A view reads it to preselect or
 * highlight; undefined means "no item": show the view as usual.
 */
export function useToolItem(): string | undefined {
  return (useRouter().state as ToolLocation).item
}

/**
 * Opens another tool on the shell in the same workspace, at a view and optionally an item:
 * `openInTool('releases-new', 'detail', 'rWinterGifts')`. Seams between tools (a campaign and its release, a test and
 * its release, a locale launch) use this, so no tool hard-codes the workspace path.
 */
export function useOpenInTool(): (tool: string, view: string, item?: string) => void {
  const {navigateUrl} = useRouter()
  const {basePath} = useWorkspace()
  return (tool, view, item) => {
    const base = basePath === '/' ? '' : basePath
    navigateUrl({path: `${base}/${tool}/${view}${item ? `/${encodeURIComponent(item)}` : ''}`})
  }
}

export function ToolShell(props: {title: string; subtitle?: ReactNode; sections: ToolSection[]}) {
  const {title, subtitle, sections} = props
  // Inside a tool, the router is scoped to the tool: its state is this tool's own `{view}`.
  const router = useRouter()
  const toolState = router.state as ToolLocation
  const all = sections.flatMap((section) => section.views)
  const current = all.find((view) => view.id === toolState.view) ?? all[0]

  return (
    <Flex height="fill">
      <Card
        as="nav"
        borderRight
        paddingX={2}
        paddingY={4}
        style={{width: 248, flexShrink: 0, overflow: 'auto'}}
      >
        <Stack gap={3} paddingX={2} paddingBottom={4}>
          <Text as="h1" size={2} weight="semibold">
            {title}
          </Text>
          {subtitle && (
            <Text muted size={1}>
              {subtitle}
            </Text>
          )}
        </Stack>
        <Stack gap={4}>
          {sections.map((section) => (
            <Stack key={section.title} gap={1}>
              <Box paddingX={3} paddingBottom={2}>
                <Text muted size={0} weight="medium">
                  {section.title}
                </Text>
              </Box>
              {section.views.map((view) => {
                const selected = view.id === current?.id
                return (
                  <Card
                    key={view.id}
                    as="button"
                    radius={2}
                    paddingX={3}
                    paddingY={3}
                    tone={selected ? 'primary' : 'default'}
                    selected={selected}
                    pressed={selected}
                    data-tool-view={view.id}
                    onClick={() => router.navigate({view: view.id})}
                    style={{textAlign: 'left', border: 0, cursor: 'pointer'}}
                  >
                    <Flex align="center" gap={2}>
                      <Box flex={1}>
                        <Text size={1} weight={selected ? 'medium' : 'regular'}>
                          {view.title}
                        </Text>
                      </Box>
                      {(view.badge ?? (view.component ? undefined : view.horizon)) && (
                        <Badge fontSize={0}>{view.badge ?? view.horizon}</Badge>
                      )}
                    </Flex>
                  </Card>
                )
              })}
            </Stack>
          ))}
        </Stack>
      </Card>
      <Box flex={1} overflow="auto">
        {current?.component ? (
          <current.component />
        ) : current ? (
          <PlannedView view={current} />
        ) : null}
      </Box>
    </Flex>
  )
}

/** What a view shows until it is built: its question, its track and when it arrives. */
function PlannedView({view}: {view: ToolView}) {
  return (
    <Box padding={5} style={{maxWidth: 720}}>
      <Stack gap={4}>
        <Flex gap={2}>
          <Badge>{view.track}</Badge>
          <Badge tone="primary">{view.horizon}</Badge>
        </Flex>
        <Heading as="h2" size={3}>
          {view.title}
        </Heading>
        <Text size={2}>{view.question}</Text>
        <Card padding={3} radius={2} border tone="transparent">
          <Text muted size={1}>
            Planned. The design lives on the Figma page “{view.track}” in Variants · Product areas.
            This view is built on the tooling branch next.
          </Text>
        </Card>
      </Stack>
    </Box>
  )
}
