// The Personalization tool (Enterprise, E1 and up). Owned by the Personalisation agent.
// Sections follow Variants Product Areas ch. 03: Work, Tests, Set up. Tests live inside Personalization (decided 12 Nov).
// Each view names its Figma track (P-T#, X-T#) and when it is planned to arrive (PLAN.md §2).
import {UsersIcon} from '@sanity/icons/Users'
import {definePlugin} from 'sanity'

import {type ToolSection, ToolShell, toolShellRouter} from '../shell/ToolShell'
import {AudienceSeesView} from './views/AudienceSeesView'
import {AudiencesView} from './views/AudiencesView'
import {CampaignsView} from './views/CampaignsView'
import {NeedsAttentionView} from './views/NeedsAttentionView'
import {TestsView} from './views/TestsView'

/** Personalization runs in the Enterprise workspace only (E1 and up). */
function EnterpriseNeedsAttention() {
  return <NeedsAttentionView workspace="enterprise" />
}

function EnterpriseCampaigns() {
  return <CampaignsView workspace="enterprise" />
}

function EnterpriseTests() {
  return <TestsView workspace="enterprise" />
}

export const personalizationSections: ToolSection[] = [
  {
    title: 'Work',
    views: [
      {
        id: 'needs-attention',
        title: 'Needs attention',
        track: 'P-T4',
        horizon: 'Open beta',
        component: EnterpriseNeedsAttention,
        question:
          'What needs me now? A missing version, a Default that changed, a campaign or a test that is ending.',
      },
      {
        id: 'coverage',
        title: 'Coverage',
        track: 'S-T5',
        horizon: 'GA · 19 Mar',
        question: 'Which pages have a version for each audience, and which still show Default?',
      },
      {
        id: 'what-an-audience-sees',
        title: 'What an audience sees',
        track: 'P-T2',
        horizon: 'GA · 19 Mar',
        component: AudienceSeesView,
        question:
          'Pick a visitor by context and read each page as they will see it, with the reason each version wins.',
      },
      {
        id: 'campaigns',
        title: 'Campaigns',
        track: 'P-T3',
        horizon: 'GA · 19 Mar',
        component: EnterpriseCampaigns,
        question:
          'Which campaign versions run when? Timing comes from the release, so there is no second clock.',
      },
      {
        id: 'all-versions',
        title: 'All versions',
        track: 'S-T5',
        horizon: 'Open beta',
        question: 'Every version across documents, grouped by variant.',
      },
    ],
  },
  {
    title: 'Tests',
    views: [
      {
        id: 'tests',
        title: 'Tests',
        track: 'X-T1',
        horizon: 'GA · 19 Mar',
        component: EnterpriseTests,
        question:
          'Which tests are running, their arms, and when each ends. The end date is read from the release in experiment mode.',
      },
      {
        id: 'results',
        title: 'Results and winners',
        track: 'X-T2',
        horizon: '21 May',
        question:
          'What did the experimentation platform measure, and should the winner become Default?',
      },
      {
        id: 'ended',
        title: 'Ended tests',
        track: 'X-T3',
        horizon: '21 May',
        question: 'Which ended tests still have arms to clean up?',
      },
    ],
  },
  {
    title: 'Set up',
    views: [
      {
        id: 'audiences',
        title: 'Audiences',
        track: 'P-T1',
        horizon: 'Open beta',
        component: AudiencesView,
        question:
          'Who is each version for? Audiences grouped by sub use case, with where each one is decided.',
      },
      {
        id: 'dimensions',
        title: 'Dimensions',
        track: 'S-T2',
        horizon: 'GA · 19 Mar',
        question:
          'Which dimensions exist (audience, market, campaign, experiment) and which values each has.',
      },
      {
        id: 'connections',
        title: 'Connections',
        track: 'P-T5',
        horizon: '9 Jul',
        question: 'Which CDP, CRM and experimentation platforms feed audiences and results.',
      },
    ],
  },
]

export const personalization = definePlugin({
  name: 'variants-tooling-personalization',
  tools: (prev) => [
    ...prev,
    {
      name: 'personalization',
      title: 'Personalization',
      icon: UsersIcon,
      router: toolShellRouter,
      component: () => (
        <ToolShell
          title="Personalization"
          subtitle="Enterprise · versions of content for audiences, campaigns and tests"
          sections={personalizationSections}
        />
      ),
    },
  ],
})
