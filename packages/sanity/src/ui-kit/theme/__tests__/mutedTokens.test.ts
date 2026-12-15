import resolved from '@repo/eval-sanity-theme/resolved.json'
import {studioTheme} from '@sanity/ui'
import {describe, expect, test} from 'vitest'

type Scheme = 'light' | 'dark'

const SCHEMES: Scheme[] = ['light', 'dark']
// `primary` is the accent in this theme, and the theme has no ghost colours for the neutral tones
const TONES = ['default', 'positive', 'caution', 'critical'] as const
const STATES = ['enabled', 'hovered', 'pressed', 'selected', 'disabled'] as const
const ROLES = ['bg', 'fg', 'border', 'icon'] as const

const theme: Record<Scheme, Record<string, string>> = resolved

type Muted = Record<
  (typeof TONES)[number],
  Record<(typeof STATES)[number], Record<(typeof ROLES)[number], string>>
>

describe('v4 color.muted.<tone>.<state>', () => {
  test.each(SCHEMES)('is colors.ghost.<tone>.<state> of the theme in the %s scheme', (scheme) => {
    // oxlint-disable-next-line typescript/no-deprecated -- v4's own colours are the reference
    const muted: Muted = studioTheme.color[scheme].default.muted
    for (const tone of TONES) {
      for (const state of STATES) {
        for (const role of ROLES) {
          const token = `color.ghost.${tone}.${state}.${role}`
          expect(theme[scheme][token], `${scheme} ${token}`).toBe(muted[tone][state][role])
        }
      }
    }
  })
})
