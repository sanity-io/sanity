import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

// A text field's padding as v4 has it: the text's ascender and descender come off the top and
// bottom padding and the border off all four, because v4 draws its border inset. A font size sets
// the text metrics and a space step the padding, both static, so a field writes no inline styles.

export const fieldFont = stylex.create({
  s0: {
    '--field-ascender': primitives['--sanity-font-text-0-ascender'],
    '--field-descender': primitives['--sanity-font-text-0-descender'],
  },
  s1: {
    '--field-ascender': primitives['--sanity-font-text-1-ascender'],
    '--field-descender': primitives['--sanity-font-text-1-descender'],
  },
  s2: {
    '--field-ascender': primitives['--sanity-font-text-2-ascender'],
    '--field-descender': primitives['--sanity-font-text-2-descender'],
  },
  s3: {
    '--field-ascender': primitives['--sanity-font-text-3-ascender'],
    '--field-descender': primitives['--sanity-font-text-3-descender'],
  },
  s4: {
    '--field-ascender': primitives['--sanity-font-text-4-ascender'],
    '--field-descender': primitives['--sanity-font-text-4-descender'],
  },
})

// A field's icon as v4 sizes it: the icon size of the field's text size, trimmed on every side the
// way `Text` trims an icon, so the box around it is narrower than the icon
export const fieldIconVars = stylex.create({
  s0: {
    '--field-icon-size': primitives['--sanity-font-text-0-icon-size'],
    '--field-icon-trim': `calc(${primitives['--sanity-font-text-0-ascender']} * -1 - 1px)`,
  },
  s1: {
    '--field-icon-size': primitives['--sanity-font-text-1-icon-size'],
    '--field-icon-trim': `calc(${primitives['--sanity-font-text-1-ascender']} * -1 - 1px)`,
  },
  s2: {
    '--field-icon-size': primitives['--sanity-font-text-2-icon-size'],
    '--field-icon-trim': `calc(${primitives['--sanity-font-text-2-ascender']} * -1 - 1px)`,
  },
  s3: {
    '--field-icon-size': primitives['--sanity-font-text-3-icon-size'],
    '--field-icon-trim': `calc(${primitives['--sanity-font-text-3-ascender']} * -1 - 1px)`,
  },
  s4: {
    '--field-icon-size': primitives['--sanity-font-text-4-icon-size'],
    '--field-icon-trim': `calc(${primitives['--sanity-font-text-4-ascender']} * -1 - 1px)`,
  },
})

export const fieldIconSlot = stylex.create({
  slot: {
    fontSize: 'var(--field-icon-size)',
    // The rule that trims the icon is on the icon, which the slot's own property list cannot reach
    margin: {'default': null, ':is(*) > [data-sanity-icon]': 'var(--field-icon-trim)'},
  },
})

export const fieldSpace = stylex.create({
  s0: {
    paddingBottom: `calc(${primitives['--sanity-space-0']} - var(--field-descender) - ${primitives['--sanity-size-border-width']})`,
    paddingLeft: `calc(${primitives['--sanity-space-0']} - ${primitives['--sanity-size-border-width']})`,
    paddingRight: `calc(${primitives['--sanity-space-0']} - ${primitives['--sanity-size-border-width']})`,
    paddingTop: `calc(${primitives['--sanity-space-0']} - var(--field-ascender) - ${primitives['--sanity-size-border-width']})`,
  },
  s1: {
    paddingBottom: `calc(${primitives['--sanity-space-1']} - var(--field-descender) - ${primitives['--sanity-size-border-width']})`,
    paddingLeft: `calc(${primitives['--sanity-space-1']} - ${primitives['--sanity-size-border-width']})`,
    paddingRight: `calc(${primitives['--sanity-space-1']} - ${primitives['--sanity-size-border-width']})`,
    paddingTop: `calc(${primitives['--sanity-space-1']} - var(--field-ascender) - ${primitives['--sanity-size-border-width']})`,
  },
  s2: {
    paddingBottom: `calc(${primitives['--sanity-space-2']} - var(--field-descender) - ${primitives['--sanity-size-border-width']})`,
    paddingLeft: `calc(${primitives['--sanity-space-2']} - ${primitives['--sanity-size-border-width']})`,
    paddingRight: `calc(${primitives['--sanity-space-2']} - ${primitives['--sanity-size-border-width']})`,
    paddingTop: `calc(${primitives['--sanity-space-2']} - var(--field-ascender) - ${primitives['--sanity-size-border-width']})`,
  },
  s3: {
    paddingBottom: `calc(${primitives['--sanity-space-3']} - var(--field-descender) - ${primitives['--sanity-size-border-width']})`,
    paddingLeft: `calc(${primitives['--sanity-space-3']} - ${primitives['--sanity-size-border-width']})`,
    paddingRight: `calc(${primitives['--sanity-space-3']} - ${primitives['--sanity-size-border-width']})`,
    paddingTop: `calc(${primitives['--sanity-space-3']} - var(--field-ascender) - ${primitives['--sanity-size-border-width']})`,
  },
  s4: {
    paddingBottom: `calc(${primitives['--sanity-space-4']} - var(--field-descender) - ${primitives['--sanity-size-border-width']})`,
    paddingLeft: `calc(${primitives['--sanity-space-4']} - ${primitives['--sanity-size-border-width']})`,
    paddingRight: `calc(${primitives['--sanity-space-4']} - ${primitives['--sanity-size-border-width']})`,
    paddingTop: `calc(${primitives['--sanity-space-4']} - var(--field-ascender) - ${primitives['--sanity-size-border-width']})`,
  },
  s5: {
    paddingBottom: `calc(${primitives['--sanity-space-5']} - var(--field-descender) - ${primitives['--sanity-size-border-width']})`,
    paddingLeft: `calc(${primitives['--sanity-space-5']} - ${primitives['--sanity-size-border-width']})`,
    paddingRight: `calc(${primitives['--sanity-space-5']} - ${primitives['--sanity-size-border-width']})`,
    paddingTop: `calc(${primitives['--sanity-space-5']} - var(--field-ascender) - ${primitives['--sanity-size-border-width']})`,
  },
  s6: {
    paddingBottom: `calc(${primitives['--sanity-space-6']} - var(--field-descender) - ${primitives['--sanity-size-border-width']})`,
    paddingLeft: `calc(${primitives['--sanity-space-6']} - ${primitives['--sanity-size-border-width']})`,
    paddingRight: `calc(${primitives['--sanity-space-6']} - ${primitives['--sanity-size-border-width']})`,
    paddingTop: `calc(${primitives['--sanity-space-6']} - var(--field-ascender) - ${primitives['--sanity-size-border-width']})`,
  },
  s7: {
    paddingBottom: `calc(${primitives['--sanity-space-7']} - var(--field-descender) - ${primitives['--sanity-size-border-width']})`,
    paddingLeft: `calc(${primitives['--sanity-space-7']} - ${primitives['--sanity-size-border-width']})`,
    paddingRight: `calc(${primitives['--sanity-space-7']} - ${primitives['--sanity-size-border-width']})`,
    paddingTop: `calc(${primitives['--sanity-space-7']} - var(--field-ascender) - ${primitives['--sanity-size-border-width']})`,
  },
  s8: {
    paddingBottom: `calc(${primitives['--sanity-space-8']} - var(--field-descender) - ${primitives['--sanity-size-border-width']})`,
    paddingLeft: `calc(${primitives['--sanity-space-8']} - ${primitives['--sanity-size-border-width']})`,
    paddingRight: `calc(${primitives['--sanity-space-8']} - ${primitives['--sanity-size-border-width']})`,
    paddingTop: `calc(${primitives['--sanity-space-8']} - var(--field-ascender) - ${primitives['--sanity-size-border-width']})`,
  },
  s9: {
    paddingBottom: `calc(${primitives['--sanity-space-9']} - var(--field-descender) - ${primitives['--sanity-size-border-width']})`,
    paddingLeft: `calc(${primitives['--sanity-space-9']} - ${primitives['--sanity-size-border-width']})`,
    paddingRight: `calc(${primitives['--sanity-space-9']} - ${primitives['--sanity-size-border-width']})`,
    paddingTop: `calc(${primitives['--sanity-space-9']} - var(--field-ascender) - ${primitives['--sanity-size-border-width']})`,
  },
})

// The clear button of a text field as v4 sizes it: a bleed button with the field's font size, whose
// padding and distance from the field's edge both follow the field's padding. It hangs into the
// padding of the field, so it never sets the height of the field.
export const fieldClear = stylex.create({
  s0: {
    marginRight: `calc(${primitives['--sanity-space-0']} - ${primitives['--sanity-space-0']})`,
    padding: primitives['--sanity-space-0'],
  },
  s1: {
    marginRight: `calc(${primitives['--sanity-space-1']} - ${primitives['--sanity-space-1']})`,
    padding: primitives['--sanity-space-0'],
  },
  s2: {
    marginRight: `calc(${primitives['--sanity-space-1']} - ${primitives['--sanity-space-2']})`,
    padding: primitives['--sanity-space-1'],
  },
  s3: {
    marginRight: `calc(${primitives['--sanity-space-1']} - ${primitives['--sanity-space-3']})`,
    padding: primitives['--sanity-space-2'],
  },
  s4: {
    marginRight: `calc(${primitives['--sanity-space-2']} - ${primitives['--sanity-space-4']})`,
    padding: primitives['--sanity-space-3'],
  },
  s5: {
    marginRight: `calc(${primitives['--sanity-space-3']} - ${primitives['--sanity-space-5']})`,
    padding: primitives['--sanity-space-4'],
  },
  s6: {
    marginRight: `calc(${primitives['--sanity-space-4']} - ${primitives['--sanity-space-6']})`,
    padding: primitives['--sanity-space-5'],
  },
  s7: {
    marginRight: `calc(${primitives['--sanity-space-5']} - ${primitives['--sanity-space-7']})`,
    padding: primitives['--sanity-space-6'],
  },
  s8: {
    marginRight: `calc(${primitives['--sanity-space-6']} - ${primitives['--sanity-space-8']})`,
    padding: primitives['--sanity-space-7'],
  },
  s9: {
    marginRight: `calc(${primitives['--sanity-space-7']} - ${primitives['--sanity-space-9']})`,
    padding: primitives['--sanity-space-8'],
  },
})
