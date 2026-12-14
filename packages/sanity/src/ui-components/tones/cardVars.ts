/**
 * Global CSS for `panda.config.ts`. It keeps two contracts alive without `@sanity/ui` v4:
 *
 * - The `--card-*` custom properties v4's `Card` declared, which the studio's own styles read in
 *   about 240 files. They resolve to the shared Sanity theme's `--sanity-color-*` tokens, on
 *   `:root` and on every element that sets a tone: `@sanity/ui` 5's `.sui-tone-*` classes and the
 *   studio's `.sanity-tone-*` classes.
 * - The two v4 tones `@sanity/ui` 5 has no class for, `primary` and `transparent`: their
 *   `.sanity-tone-*` class also sets the `--sui-*` tone variables, so v5 components inside them
 *   take the tone.
 *
 * `.sanity-tone-*` paints the surface (background and text colour) like v4's `Card` did;
 * `.sui-tone-*` only scopes the variables, because v5 paints its own components.
 */

const CARD_TONES = [
  'default',
  'neutral',
  'transparent',
  'primary',
  'suggest',
  'positive',
  'caution',
  'critical',
] as const

const BADGE_TONES = ['default', 'primary', 'positive', 'caution', 'critical', 'suggest'] as const

type CardTone = (typeof CARD_TONES)[number]

/** `neutral` has no surface of its own in the theme; v4 drew it like `default`. */
function surfaceTone(tone: CardTone): string {
  return tone === 'neutral' ? 'default' : tone
}

function cardVars(tone: CardTone): Record<string, string> {
  const s = (name: string) => `var(--sanity-color-surface-${surfaceTone(tone)}-${name})`
  const vars: Record<string, string> = {
    '--card-bg-color': s('bg'),
    '--card-background-color': s('bg'),
    '--card-bg2-color': s('muted-bg'),
    '--card-muted-bg-color': s('muted-bg'),
    '--card-fg-color': s('fg'),
    '--card-muted-fg-color': s('muted-fg'),
    '--card-fg-muted-color': s('muted-fg'),
    '--card-accent-fg-color': s('accent-fg'),
    '--card-link-color': s('link'),
    '--card-link-fg-color': s('link'),
    '--card-border-color': s('border'),
    '--card-hairline-soft-color': s('border'),
    '--card-icon-color': s('icon'),
    '--card-code-bg-color': s('code-bg'),
    '--card-code-fg-color': s('code-fg'),
    '--card-kbd-bg-color': s('kbd-bg'),
    '--card-kbd-border-color': s('kbd-border'),
    '--card-kbd-fg-color': s('kbd-fg'),
    '--card-backdrop-color': s('backdrop'),
    '--card-skeleton-color-from': s('skeleton-from'),
    '--card-skeleton-color-to': s('skeleton-to'),
    '--card-focus-ring-color': 'var(--sanity-color-focus-ring)',
    '--card-focus-box-shadow': '0 0 0 1px var(--sanity-color-focus-ring)',
    '--card-shadow-outline-color': 'var(--sanity-color-shadow-outline)',
    '--card-shadow-umbra-color': 'var(--sanity-color-shadow-umbra)',
    '--card-shadow-penumbra-color': 'var(--sanity-color-shadow-penumbra)',
    '--card-shadow-ambient-color': 'var(--sanity-color-shadow-ambient)',
    '--card-code-family': 'var(--sui-mono)',
    '--card-avatar-gray-bg-color': 'var(--sanity-palette-gray-500)',
  }
  for (const badge of BADGE_TONES) {
    for (const part of ['bg', 'fg', 'dot', 'icon']) {
      vars[`--card-badge-${badge}-${part}-color`] = `var(--sanity-color-badge-${badge}-${part})`
    }
  }
  for (const part of ['bg', 'fg', 'dot', 'icon']) {
    vars[`--card-badge-neutral-${part}-color`] = `var(--sanity-color-badge-default-${part})`
  }
  return vars
}

/** The `--sui-*` tone variables for the tones `@sanity/ui` 5 has no class for. */
function ui5ToneVars(tone: 'primary' | 'transparent'): Record<string, string> {
  const s = (name: string) => `var(--sanity-color-surface-${tone}-${name})`
  const solid = (state: string, name: string) =>
    `var(--sanity-color-solid-${tone === 'transparent' ? 'default' : tone}-${state}-${name})`
  return {
    '--sui-background-low': s('bg'),
    '--sui-background-high': s('muted-bg'),
    '--sui-background-high-emphasized': solid('enabled', 'bg'),
    '--sui-background-low-emphasized': solid('hovered', 'bg'),
    '--sui-separator-high': s('border'),
    '--sui-foreground-high': s('fg'),
    '--sui-foreground-low': s('muted-fg'),
    '--sui-foreground-low-emphasized': solid('enabled', 'fg'),
  }
}

function buildCardVarsGlobalCss(): Record<string, Record<string, string>> {
  const css: Record<string, Record<string, string>> = {':root': cardVars('default')}
  for (const tone of CARD_TONES) {
    const paint = {backgroundColor: 'var(--card-bg-color)', color: 'var(--card-fg-color)'}
    if (tone === 'primary' || tone === 'transparent') {
      css[`.sanity-tone-${tone}`] = {...cardVars(tone), ...ui5ToneVars(tone), ...paint}
    } else {
      css[`.sanity-tone-${tone}, .sui-tone-${tone}`] = cardVars(tone)
      css[`.sanity-tone-${tone}`] = paint
    }
  }
  css['.sanity-tone-muted'] = {backgroundColor: 'var(--card-muted-bg-color)'}
  // ui5's component CSS is unlayered, so the class is doubled to win over `.sui-Badge-<hash>`
  css['.sanity-badge-primary.sanity-badge-primary'] = {
    '--sui-badge-background': 'var(--card-badge-primary-bg-color)',
    '--sui-badge-color': 'var(--card-badge-primary-fg-color)',
  }
  return css
}

export const cardVarsGlobalCss = buildCardVarsGlobalCss()
