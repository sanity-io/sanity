// What each plan gets in the Localization tool. Only the differences live here: every screen is shared code.
// Faheem, 10 Dec 2026: Free and Growth get 3 locales; Growth with the Locale add-on ($299/mo) has no limit.
// Enterprise has no limit, plus AI bulk and translation services. Prices and limits are labelled `new` (not shipped).
import {createContext, use} from 'react'

export type LocalizationTier = 'free' | 'growth' | 'enterprise'

export interface LocalizationPlan {
  tier: LocalizationTier
  /** The Growth Locale add-on. Ignored on Enterprise (no limit anyway) and on Free (Free upgrades first). */
  localeAddOn: boolean
}

/**
 * Locale-only definitions, OLDEST FIRST. Under a limit, a project keeps the locales it made first: the newest ones are
 * the ones over the limit (QA 10 Dec: an alphabetical cut hid fr-FR for no reason). The tool and the definition
 * dialog both use this order.
 */
export const LOCALE_DEFINITIONS_GROQ = `*[_type == "system.variant" && count(conditions) == 1 && conditions[0].name == "locale"]
  | order(_createdAt asc){_id, _createdAt, "locale": conditions[0].value, "title": metadata.title}`

/** The base document's language. Not stored anywhere yet: proposed as a project setting (new). */
export const SOURCE_LOCALE = 'en-US'

/**
 * Proposed default chain (new): an earlier locale in the same language, then the source. So de-AT falls back to
 * de-DE when de-DE was added first, and en-GB falls straight back to the source. Read only until L6.
 */
export function fallbackChain(locale: string, earlier: string[]): string[] {
  const [language] = locale.split('-')
  const sibling = earlier.find(
    (other) => other.split('-')[0] === language && other !== SOURCE_LOCALE,
  )
  return sibling ? [sibling, SOURCE_LOCALE] : [SOURCE_LOCALE]
}

/** Locales included without the add-on, on Free and Growth. */
export const BASE_LOCALE_LIMIT = 3
export const LOCALE_ADD_ON_PRICE = '$299/mo'

export function localeLimit(plan: LocalizationPlan): number | null {
  if (plan.tier === 'enterprise') return null
  if (plan.tier === 'growth' && plan.localeAddOn) return null
  return BASE_LOCALE_LIMIT
}

/**
 * Field-level sync between languages (source changes reach translations, field marks, locked fields, Out of date):
 * Enterprise only (Faheem, 10 Dec 2026). Free and Growth translations are independent copies.
 */
export function canSync(plan: LocalizationPlan): boolean {
  return plan.tier === 'enterprise'
}

/** The shared prototype clock has one time per workspace kind. */
export function clockFor(plan: LocalizationPlan): 'growth' | 'enterprise' {
  return plan.tier === 'enterprise' ? 'enterprise' : 'growth'
}

export function canTranslateInBulk(plan: LocalizationPlan): boolean {
  return plan.tier === 'enterprise'
}

export function planLabel(plan: LocalizationPlan): string {
  if (plan.tier === 'enterprise') return 'Enterprise'
  if (plan.tier === 'free') return 'Free'
  return plan.localeAddOn ? 'Growth + Locale add-on' : 'Growth'
}

/** The next step that removes the limit, or null when there is no limit. */
export function upsellFor(
  plan: LocalizationPlan,
): {title: string; body: string; action: string} | null {
  if (localeLimit(plan) === null) return null
  if (plan.tier === 'free') {
    return {
      title: 'Upgrade to Growth for more locales',
      body: `Free includes ${BASE_LOCALE_LIMIT} locales. On Growth, the Locale add-on (${LOCALE_ADD_ON_PRICE}) removes the limit.`,
      action: 'Upgrade to Growth',
    }
  }
  return {
    title: 'Add the Locale add-on',
    body: `Growth includes ${BASE_LOCALE_LIMIT} locales. The Locale add-on removes the limit for ${LOCALE_ADD_ON_PRICE}.`,
    action: 'Add to plan',
  }
}

/** The plan the tool is showing right now. The base workspace can switch it to preview the upsell path. */
export const LocalizationPlanContext = createContext<{
  plan: LocalizationPlan
  /** Mock only: nothing is billed. Lets a reviewer see the unlocked state without changing workspace. */
  setPlan?: (next: LocalizationPlan) => void
}>({plan: {tier: 'enterprise', localeAddOn: false}})

export const useLocalizationPlan = () => use(LocalizationPlanContext)
