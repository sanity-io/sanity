// The Localization tool, owned by the Localisation agent. One plugin for both workspaces: `plan` gates only what
// differs between Growth and Enterprise (locale limit, AI bulk, translation services). The screens are the same code,
// so a Growth project that upgrades sees the same tool with more in it. Views follow the L-T tracks in
// docs/initiatives/variants-tooling/PLAN.md §4. Build plan: localisation/TOOL-BUILD-PLAN.md.
import {TranslateIcon} from '@sanity/icons/Translate'
import {definePlugin} from 'sanity'

import {type ToolSection, type ToolView, ToolShell, toolShellRouter} from '../shell/ToolShell'

export type LocalizationPlan = 'growth' | 'enterprise'

/** What each plan gets. Only the differences live here; every other view is shared. */
const PLAN_GATES: Record<LocalizationPlan, {translate: boolean; localeLimitNote: string}> = {
  // The Growth locale limit waits on Faheem (TOOL-BUILD-PLAN §6 Q1). The mock shows the Free figure, labelled new.
  growth: {translate: false, localeLimitNote: 'Growth · 3 locales (new: limit not decided)'},
  enterprise: {translate: true, localeLimitNote: 'Enterprise · no locale limit'},
}

const coverage: ToolView = {
  id: 'coverage',
  title: 'Translation coverage',
  track: 'L-T1',
  horizon: '21 May',
  question: 'What is translated, what is missing, per locale?',
}

// "Out of date", not "Source changed": one label per meaning (red-team C9). Field states inside it use the
// contract's FIELD_STATE_WORDS ("Base updated", "Changed", …).
const outOfDate: ToolView = {
  id: 'out-of-date',
  title: 'Out of date',
  track: 'L-T5',
  horizon: '21 May',
  question: 'Which translations are behind their source?',
}

// GA: preview works through the language perspective, before the tool itself arrives.
const preview: ToolView = {
  id: 'preview',
  title: 'Preview a locale',
  track: 'L-T4',
  horizon: 'GA · 19 Mar',
  question: 'What will a reader in this locale see?',
}

const translate: ToolView = {
  id: 'translate',
  title: 'Get it translated',
  track: 'L-T6',
  horizon: '21 May',
  question: 'Translate with AI in bulk, or send to an agency or TMS.',
}

// 21 May, not GA: the locales screen is part of the tool. Only the pane switch and preview are GA.
const locales: ToolView = {
  id: 'locales',
  title: 'Locales and fallbacks',
  track: 'L-T2',
  horizon: '21 May',
  question: 'Which locales exist, and what falls back to what?',
}

const migrate: ToolView = {
  id: 'migrate',
  title: 'Move off the plugins',
  track: 'L-T7',
  horizon: '21 May',
  question: 'Bring documents from the i18n plugins into native localization.',
}

export function localizationSections(plan: LocalizationPlan): ToolSection[] {
  const gates = PLAN_GATES[plan]
  return [
    {
      title: 'Work',
      views: [coverage, outOfDate, preview, ...(gates.translate ? [translate] : [])],
    },
    {
      title: 'Set up',
      views: [locales, migrate],
    },
  ]
}

export const localization = definePlugin<{plan: LocalizationPlan}>((options) => {
  const plan = options?.plan ?? 'enterprise'
  const sections = localizationSections(plan)
  const subtitle = PLAN_GATES[plan].localeLimitNote

  function LocalizationTool() {
    return <ToolShell title="Localization" subtitle={subtitle} sections={sections} />
  }

  return {
    name: 'variants-tooling-localization',
    tools: (prev) => [
      ...prev,
      {
        name: 'localization',
        title: 'Localization',
        icon: TranslateIcon,
        router: toolShellRouter,
        component: LocalizationTool,
      },
    ],
  }
})
