// The Releases tool (new model, option R-D), owned by the Content Releases agent. Sits beside the stock Releases tool
// as "Releases (new)" so the two can be compared. Built on the shared ToolShell and the releases mock
// (../_mock-lake/releases). Faheem, 10 Dec: "include the new Releases tool experience into the same studio".
// Views name their track in the Content Releases Figma file (R-T1–R-T7).
import {CalendarIcon} from '@sanity/icons/Calendar'
import {Box, Stack, Text} from '@sanity/ui'
import {definePlugin} from 'sanity'

import {
  KIND_BEHAVIOUR,
  KIND_WORDS,
  type ReleaseKind,
  TRANSITIONS,
} from '../_mock-lake/releases/contract'
import {type Workspace} from '../_mock-lake/releases/fixtures'
import {type ToolSection, ToolShell, toolShellRouter} from '../shell/ToolShell'
import {NewReleaseView} from './NewReleaseView'
import {OverviewView} from './OverviewView'
import {StatusLabel} from './parts'
import {ReleaseDetailView} from './ReleaseDetailView'

function KindsView() {
  return (
    <Stack gap={4}>
      {(Object.keys(KIND_WORDS) as ReleaseKind[]).map((k) => (
        <Stack key={k} gap={2}>
          <Text weight="medium">
            {KIND_WORDS[k].label} · {KIND_BEHAVIOUR[k]}
          </Text>
          <Text size={1} muted>
            {KIND_WORDS[k].help}
          </Text>
          {TRANSITIONS.filter((t) => t.behaviours.includes(KIND_BEHAVIOUR[k])).map((t) => (
            <Text key={`${t.action}${t.to}`} size={1} muted>
              {t.from.join(' / ')} → {t.to} · {t.label} ({t.who}) <StatusLabel status={t.status} />
            </Text>
          ))}
        </Stack>
      ))}
    </Stack>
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
          component: () => (
            <Box padding={5}>
              <OverviewView workspace={workspace} />
            </Box>
          ),
        },
        {
          id: 'detail',
          title: 'Release',
          track: 'R-T2 · R-T6 · R-T7',
          horizon: 'GA · 19 Mar',
          question: 'What is in this release, can it go, and what can I do with it now?',
          component: () => (
            <Box padding={5}>
              <ReleaseDetailView workspace={workspace} />
            </Box>
          ),
        },
        {
          id: 'new',
          title: 'New release',
          track: 'R-T2',
          horizon: 'GA · 19 Mar',
          question: 'Pick a kind, a window and which content.',
          component: () => (
            <Box padding={5}>
              <NewReleaseView workspace={workspace} />
            </Box>
          ),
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
          component: () => (
            <Box padding={5}>
              <KindsView />
            </Box>
          ),
        },
      ],
    },
  ]
}

export const releasesTool = definePlugin<{workspace: Workspace}>(({workspace}) => {
  const sections = sectionsFor(workspace)
  return {
    name: 'variants-tooling-releases',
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
