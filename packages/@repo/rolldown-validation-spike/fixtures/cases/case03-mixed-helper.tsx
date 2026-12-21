import {SparklesIcon} from '@sanity/icons/Sparkles'
import {Badge} from '@sanity/ui'
import {type StringRule} from 'sanity'

const SHARED_PATTERN = /^[A-Z]{3}-\d{3}$/

export function validateSkuCode(value: string | undefined): true | string {
  if (!value) return true
  return SHARED_PATTERN.test(value) ? true : 'SKU must match AAA-000'
}

export function SkuBadge({label}: {label: string}) {
  return (
    <Badge tone="primary">
      <SparklesIcon /> {label}
    </Badge>
  )
}

/**
 * Anti-pattern: shared helper closure/object coupling UI component & validation rule.
 */
export function createSkuPreset() {
  const badgeIcon = SparklesIcon
  return {
    icon: badgeIcon,
    // Captures UI-coupled `badgeIcon` in the same object/closure scope
    validation: (rule: StringRule) =>
      rule.required().custom((val: unknown) => {
        if (!badgeIcon) return 'Missing icon'
        return typeof val === 'string' ? validateSkuCode(val) : 'Invalid SKU'
      }),
  }
}
