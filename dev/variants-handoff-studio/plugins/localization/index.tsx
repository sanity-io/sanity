// The Localization tool, owned by the Localisation agent. One plugin for every workspace: the plan gates only what
// differs (locale limit, AI bulk, translation services). The screens are the same code, so a project that upgrades
// sees the same tool with more in it. Views follow the L-T tracks in docs/initiatives/variants-tooling/PLAN.md §4.
// Build plan: localisation/TOOL-BUILD-PLAN.md.
import {TranslateIcon} from '@sanity/icons/Translate'
import {Button, Flex, Stack, Text} from '@sanity/ui'
import {lazy, useMemo, useState} from 'react'
import {definePlugin, type LayoutProps} from 'sanity'

import {type ToolSection, type ToolView, ToolShell, toolShellRouter} from '../shell/ToolShell'
import {
  canSync,
  canTranslateInBulk,
  localeLimit,
  type LocalizationPlan,
  LocalizationPlanContext,
  planLabel,
} from './plan'
import {CoverageView} from './views/CoverageView'
import {LocalesView} from './views/LocalesView'
import {MigrateView} from './views/MigrateView'
import {OutOfDateView} from './views/OutOfDateView'
import {PreviewView} from './views/PreviewView'

export type {LocalizationPlan, LocalizationTier} from './plan'

const coverage: ToolView = {
  id: 'coverage',
  title: 'Translation coverage',
  track: 'L-T1',
  horizon: '21 May',
  question: 'What is translated, what is missing, per locale?',
  component: CoverageView,
}

// "Out of date", not "Source changed": one label per meaning (red-team C9). Field states inside it use the
// contract's FIELD_STATE_WORDS ("Base updated", "Changed", …).
const outOfDate: ToolView = {
  id: 'out-of-date',
  title: 'Out of date',
  track: 'L-T5',
  horizon: '21 May',
  question: 'Which translations are behind their source?',
  component: OutOfDateView,
}

// GA: preview works through the language perspective, before the tool itself arrives.
const preview: ToolView = {
  id: 'preview',
  title: 'Preview a locale',
  track: 'L-T4',
  horizon: 'GA · 19 Mar',
  question: 'What will a reader in this locale see?',
  component: PreviewView,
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
  component: LocalesView,
}

const migrate: ToolView = {
  id: 'migrate',
  title: 'Move off the plugins',
  track: 'L-T7',
  horizon: '21 May',
  question: 'Bring documents from the i18n plugins into native localization.',
  component: MigrateView,
}

export function localizationSections(plan: LocalizationPlan): ToolSection[] {
  return [
    {
      title: 'Work',
      views: [
        coverage,
        // Plan-gated views stay listed with the plan that unlocks them (S-T1 option row Q2, D13).
        canSync(plan) ? outOfDate : {...outOfDate, badge: 'Enterprise'},
        preview,
        ...(canTranslateInBulk(plan) ? [translate] : []),
      ],
    },
    {
      title: 'Set up',
      views: [locales, migrate],
    },
  ]
}

function subtitleFor(plan: LocalizationPlan) {
  const limit = localeLimit(plan)
  return `${planLabel(plan)} · ${limit === null ? 'no locale limit' : `${limit} locales`}`
}

/**
 * Options. `plan: 'growth' | 'enterprise'` is the first form the workspaces used: it maps to Growth with the
 * Locale add-on, or Enterprise. `previewUpsell` adds a "Viewing as Free / Growth" switch, for the workspace
 * that shows the plans without the add-on.
 */
export type LocalizationOptions = (
  | {plan: 'growth' | 'enterprise'}
  | (LocalizationPlan & {previewUpsell?: boolean})
) & {
  /**
   * Handle the `variant` intent (links that open a variant definition) by opening Locales. Only for workspaces that
   * hide the Variants tool (Free, Growth), where nothing else handles it and the link would show a blank page.
   */
  handleVariantLinks?: boolean
}

const VARIANT_INTENT = 'variant'

// Lazy: LocaleLayout imports the internals `/lazy` entry, which studio config code must not load up front.
const LocaleLayout = lazy(() => import('./LocaleLayout'))

function toPlan(options: LocalizationOptions | undefined): LocalizationPlan {
  if (!options) return {tier: 'enterprise', localeAddOn: false}
  if ('plan' in options) {
    return options.plan === 'growth'
      ? {tier: 'growth', localeAddOn: true}
      : {tier: 'enterprise', localeAddOn: false}
  }
  return {tier: options.tier, localeAddOn: options.localeAddOn}
}

export const localization = definePlugin<LocalizationOptions | undefined>((options) => {
  const initial = toPlan(options)
  const previewUpsell = Boolean(options && 'tier' in options && options.previewUpsell)

  function LocalizationTool() {
    const [plan, setPlan] = useState(initial)
    const sections = useMemo(() => localizationSections(plan), [plan])
    const context = useMemo(() => ({plan, setPlan: previewUpsell ? setPlan : undefined}), [plan])

    const subtitle = previewUpsell ? (
      <Stack gap={2}>
        <Text muted size={1}>
          {subtitleFor(plan)}
        </Text>
        <Flex gap={1} align="center" wrap="wrap">
          <Text muted size={1}>
            Viewing as
          </Text>
          {(['free', 'growth'] as const).map((tier) => (
            <Button
              key={tier}
              fontSize={1}
              padding={2}
              mode={plan.tier === tier && !plan.localeAddOn ? 'default' : 'ghost'}
              text={tier === 'free' ? 'Free' : 'Growth'}
              onClick={() => setPlan({tier, localeAddOn: false})}
            />
          ))}
        </Flex>
      </Stack>
    ) : (
      subtitleFor(plan)
    )

    return (
      <LocalizationPlanContext.Provider value={context}>
        <ToolShell title="Localization" subtitle={subtitle} sections={sections} />
      </LocalizationPlanContext.Provider>
    )
  }

  return {
    name: 'variants-tooling-localization',
    studio: {
      components: {
        layout: (props: LayoutProps) => <LocaleLayout {...props} plan={initial} />,
      },
    },
    tools: (prev) => [
      ...prev,
      {
        name: 'localization',
        title: 'Localization',
        icon: TranslateIcon,
        router: toolShellRouter,
        component: LocalizationTool,
        ...(options?.handleVariantLinks
          ? {
              canHandleIntent: (intent: string) => intent === VARIANT_INTENT,
              getIntentState: () => ({view: 'locales'}),
            }
          : {}),
      },
    ],
  }
})
