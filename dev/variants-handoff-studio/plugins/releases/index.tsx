// The Releases tool (new model, option R-D), owned by the Content Releases agent. Sits beside the stock Releases tool
// as "Releases (new)" so the two can be compared. Built on the shared ToolShell and the releases mock
// (../_mock-lake/releases). Faheem, 10 Dec: "include the new Releases tool experience into the same studio".
// Views name their track in the Content Releases Figma file (R-T1–R-T7).
import {CalendarIcon} from '@sanity/icons/Calendar'
import {Flex, Stack, Text} from '@sanity/ui'
import {lazy} from 'react'
import {definePlugin, type LayoutProps} from 'sanity'

import {
  KIND_BEHAVIOUR,
  KIND_WORDS,
  type ReleaseKind,
  TRANSITIONS,
} from '../_mock-lake/releases/contract'
import {type Workspace} from '../_mock-lake/releases/fixtures'
import {type ToolSection, ToolShell, toolShellRouter} from '../shell/ToolShell'
import {type Column, ToolPage, ToolTable} from '../shell/ui'
import {NewReleaseView} from './NewReleaseView'
import {OverviewView} from './OverviewView'
import {StatusLabel} from './parts'
import {ReleaseDetailView} from './ReleaseDetailView'

const KINDS: ReleaseKind[] = ['campaign', 'recurring', 'launch', 'bundle', 'experiment']

const KIND_COLUMNS: Column[] = [
  {key: 'kind', title: 'Kind', width: 320},
  {key: 'behaviour', title: 'Behaviour', width: 120},
  {key: 'moves', title: 'Moves'},
]

function KindsView() {
  return (
    <ToolPage
      title="Kinds and lifecycle"
      subtitle="What each kind of release does, and the moves it can make. The kind sets the behaviour."
      note="R-T2 · the state machine from the release object model"
    >
      <ToolTable
        columns={KIND_COLUMNS}
        rows={KINDS}
        rowKey={(k) => k}
        renderCell={(k, column) => {
          switch (column.key) {
            case 'kind':
              return (
                <Stack gap={2}>
                  <Text size={1} weight="medium">
                    {KIND_WORDS[k].label}
                  </Text>
                  <Text size={1} muted>
                    {KIND_WORDS[k].help}
                  </Text>
                </Stack>
              )
            case 'behaviour':
              return (
                <Text size={1} muted>
                  {KIND_BEHAVIOUR[k]}
                </Text>
              )
            case 'moves':
              return (
                <Stack gap={2}>
                  {TRANSITIONS.filter((t) => t.behaviours.includes(KIND_BEHAVIOUR[k])).map((t) => (
                    <Flex key={`${t.action}${t.to}`} gap={2} align="center">
                      <Text size={1} muted>
                        {t.from.join(' / ')} → {t.to} · {t.label} ({t.who})
                      </Text>
                      <StatusLabel status={t.status} />
                    </Flex>
                  ))}
                </Stack>
              )
            default:
              return null
          }
        }}
      />
    </ToolPage>
  )
}

function sectionsFor(workspace: Workspace): ToolSection[] {
  return [
    {
      title: 'Work',
      views: [
        {
          id: 'overview',
          title: 'All releases',
          track: 'R-T5',
          horizon: 'GA · 19 Mar',
          question: "What's happening across all releases, and when does each one run?",
          component: () => <OverviewView workspace={workspace} />,
        },
        {
          id: 'detail',
          title: 'Release',
          track: 'R-T2 · R-T6 · R-T7',
          horizon: 'GA · 19 Mar',
          question: 'What is in this release, can it go, and what can I do with it now?',
          component: () => <ReleaseDetailView workspace={workspace} />,
        },
        {
          id: 'new',
          title: 'New release',
          track: 'R-T2',
          horizon: 'GA · 19 Mar',
          question: 'Pick a kind, a window and which content.',
          component: () => <NewReleaseView workspace={workspace} />,
        },
      ],
    },
    {
      title: 'Set up',
      views: [
        {
          id: 'kinds',
          title: 'Kinds and lifecycle',
          track: 'R-T2',
          horizon: 'GA · 19 Mar',
          question: 'What each kind of release does, and the moves it can make.',
          component: () => <KindsView />,
        },
      ],
    },
  ]
}

// Lazy: ReleasesLayout imports the internals `/lazy` entry, which studio config code must not load up front.
const ReleasesLayout = lazy(() => import('./ReleasesLayout'))

export const releasesTool = definePlugin<{workspace: Workspace}>(({workspace}) => {
  const sections = sectionsFor(workspace)
  return {
    name: 'variants-tooling-releases',
    studio: {
      components: {
        layout: (props: LayoutProps) => <ReleasesLayout {...props} workspace={workspace} />,
      },
    },
    tools: (prev) => [
      ...prev,
      {
        name: 'releases-new',
        title: 'Releases (new)',
        icon: CalendarIcon,
        router: toolShellRouter,
        component: () => (
          <ToolShell
            title="Releases (new)"
            subtitle="The release as its own object. Mock data, with a prototype clock."
            sections={sections}
          />
        ),
      },
    ],
  }
})
