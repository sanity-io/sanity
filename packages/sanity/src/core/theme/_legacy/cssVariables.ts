import {type LegacyThemeProps} from './types'

type Targets = readonly (readonly [name: `--${string}`, format?: (value: string) => string])[]

const focusOutline = (value: string) => `1px solid ${value}`

/**
 * Where each legacy property lands in the shared theme: the `--sanity-*` tokens that Studio's own
 * styles read, and the `--sui-*` variables `@sanity/ui` 5 reads. A property only reaches the
 * theme when the legacy theme sets it, so the defaults of the shared theme stay in place.
 *
 * The order matters where two properties share a target: the later one wins, which keeps
 * `--default-button-primary-color` ahead of `--brand-primary` for the primary button.
 */
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
const LEGACY_TARGETS: readonly (readonly [keyof LegacyThemeProps, Targets])[] = [
  ['--font-family-base', [['--sui-sans']]],
  ['--font-family-monospace', [['--sui-mono']]],

  ['--black', [['--sui-black']]],
  ['--white', [['--sui-white']]],
  ['--gray', [['--sanity-palette-gray-500']]],
  ['--gray-base', [['--sanity-palette-gray-500']]],

  [
    '--brand-primary',
    [
      ['--sui-brand-background'],
      ['--sui-active-background-emphasized'],
      ['--sanity-color-badge-primary-dot'],
      ['--sanity-color-badge-primary-icon'],
      ['--sanity-color-solid-primary-enabled-bg'],
      ['--sanity-color-solid-primary-enabled-border'],
    ],
  ],

  [
    '--component-bg',
    [
      ['--sui-background-low'],
      ['--sui-backdrop'],
      ['--sanity-color-surface-default-bg'],
      ['--sanity-color-surface-default-kbd-bg'],
    ],
  ],
  ['--component-text-color', [['--sui-foreground-high'], ['--sanity-color-surface-default-fg']]],

  ['--default-button-color', [['--sanity-color-solid-default-enabled-bg']]],
  [
    '--default-button-primary-color',
    [['--sanity-color-solid-primary-enabled-bg'], ['--sanity-color-solid-primary-enabled-border']],
  ],
  [
    '--default-button-success-color',
    [['--sanity-color-solid-positive-enabled-bg'], ['--sanity-color-badge-positive-dot']],
  ],
  [
    '--default-button-warning-color',
    [['--sanity-color-solid-caution-enabled-bg'], ['--sanity-color-badge-caution-dot']],
  ],
  [
    '--default-button-danger-color',
    [['--sanity-color-solid-critical-enabled-bg'], ['--sanity-color-badge-critical-dot']],
  ],

  ['--focus-color', [['--sanity-color-focus-ring'], ['--sui-focus-outline', focusOutline]]],

  ['--state-info-color', [['--sanity-color-badge-primary-icon']]],
  ['--state-success-color', [['--sanity-color-badge-positive-icon']]],
  ['--state-warning-color', [['--sanity-color-badge-caution-icon']]],
  [
    '--state-danger-color',
    [['--sanity-color-badge-critical-icon'], ['--sui-error-background-emphasized']],
  ],

  ['--main-navigation-color', [['--sanity-main-navigation-color']]],
  ['--main-navigation-color--inverted', [['--sanity-main-navigation-color-inverted']]],
]

/**
 * Maps the properties a legacy theme sets to the custom properties of the shared theme.
 *
 * @internal
 */
export function _buildLegacyCssVariables(
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  legacyTheme: Partial<LegacyThemeProps>,
): Record<`--${string}`, string> {
  const variables: Record<`--${string}`, string> = {}
  for (const [property, targets] of LEGACY_TARGETS) {
    const value = legacyTheme[property]
    if (!value) continue
    for (const [name, format] of targets) {
      variables[name] = format ? format(value) : value
    }
  }
  return variables
}
