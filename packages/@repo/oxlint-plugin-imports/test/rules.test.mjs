import {RuleTester} from 'oxlint/plugins-dev'
import {describe, it} from 'vitest'

import plugin from '../src/index.mjs'

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester()

const ts = (code, output) => ({
  code,
  filename: 'file.ts',
  ...(output === undefined ? {} : {output, errors: [{messageId: 'preferTopLevel'}]}),
})

tester.run('no-export-type-side-effects', plugin.rules['no-export-type-side-effects'], {
  valid: [
    ts(`export type {A, B} from './a'`),
    ts(`export {a, type B} from './a'`),
    ts(`export {a, b} from './a'`),
    ts(`export * from './a'`),
    ts(`export type * from './a'`),
    ts(`export {}`),
    ts(`export const a = 1`),
    ts(`type A = string\nexport type {A}`),
    ts(`const a = 1\ntype B = string\nexport {a, type B}`),
  ],
  invalid: [
    ts(`export {type A} from './a'`, `export type {A} from './a'`),
    ts(`export {type A, type B as C} from './a'`, `export type {A, B as C} from './a'`),
    ts(`export {type A as default} from './a'`, `export type {A as default} from './a'`),
    ts(
      `export {\n  type A,\n  // keep me\n  type B,\n} from './a'`,
      `export type {\n  A,\n  // keep me\n  B,\n} from './a'`,
    ),
    ts(`type A = string\nexport {type A}`, `type A = string\nexport type {A}`),
  ],
})
