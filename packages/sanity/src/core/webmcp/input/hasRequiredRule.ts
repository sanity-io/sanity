import {type Rule} from '@sanity/types'

/**
 * Whether a value is required. A `required` that only warns does not count.
 *
 * @internal
 */
export const hasRequiredRule = (rules: readonly Rule[]): boolean =>
  // oxlint-disable-next-line typescript/no-deprecated -- a rule has no public way to read its level
  rules.some((rule) => rule.isRequired() && (rule._level ?? 'error') === 'error')
