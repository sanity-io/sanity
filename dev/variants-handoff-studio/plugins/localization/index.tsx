// The Localization tool. OWNED BY THE LOCALISATION AGENT (Kim): this is only the starting stub the Personalisation agent
// wired so the workspaces build. One plugin for both workspaces; `plan` gates only what differs between Growth and
// Enterprise (locale limit, AI bulk, translation services). Views follow Kim's L-T tracks (PLAN.md §4).
import {TranslateIcon} from '@sanity/icons/Translate'
import {definePlugin} from 'sanity'

import {type ToolSection, ToolShell, toolShellRouter} from '../shell/ToolShell'

export type LocalizationPlan = 'growth' | 'enterprise'

export const localizationSections: ToolSection[] = [
  {
    title: 'Work',
    views: [
      {
        id: 'coverage',
        title: 'Translation coverage',
        track: 'L-T1',
        horizon: '21 May',
        question: 'What is translated, what is missing, per locale?',
      },
      {
        id: 'out-of-date',
        title: 'Source changed',
        track: 'L-T5',
        horizon: '21 May',
        question: 'Which translations are behind their source?',
      },
      {
        id: 'preview',
        title: 'Preview a locale',
        track: 'L-T4',
        horizon: 'GA · 19 Mar',
        question: 'What will a reader in this locale see?',
      },
      {
        id: 'translate',
        title: 'Get it translated',
        track: 'L-T6',
        horizon: '21 May',
        question: 'Translate with AI in bulk, or send to an agency or TMS.',
      },
    ],
  },
  {
    title: 'Set up',
    views: [
      {
        id: 'locales',
        title: 'Locales and fallbacks',
        track: 'L-T2',
        horizon: 'GA · 19 Mar',
        question: 'Which locales exist, and what falls back to what?',
      },
      {
        id: 'migrate',
        title: 'Move off the plugins',
        track: 'L-T7',
        horizon: '21 May',
        question: 'Bring documents from the i18n plugins into native localization.',
      },
    ],
  },
]

export const localization = definePlugin<{plan: LocalizationPlan}>((options) => ({
  name: 'variants-tooling-localization',
  tools: (prev) => [
    ...prev,
    {
      name: 'localization',
      title: 'Localization',
      icon: TranslateIcon,
      router: toolShellRouter,
      component: () => (
        <ToolShell
          title="Localization"
          subtitle={
            options?.plan === 'growth'
              ? 'Growth · native localization'
              : 'Enterprise · localization'
          }
          sections={localizationSections}
        />
      ),
    },
  ],
}))
