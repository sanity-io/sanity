import {isDocumentSchemaType} from '@sanity/types'
import {describe, expect, test} from 'vitest'

import {getMockWorkspace} from '../../../../../test/testUtils/getMockWorkspaceFromConfig'
import {type SingleWorkspace} from '../../../config/types'
import {type CapabilityPatch} from '../../types'
import {findCustomInput} from '../findCustomInput'
import {planEdit} from '../planEdit'
import {TEST_CONFIG} from './testSchema'

const setup = async (config: Partial<SingleWorkspace> = {}) => {
  const workspace = await getMockWorkspace({config: {...TEST_CONFIG, ...config}})
  const plan = (
    patches: CapabilityPatch[],
    value: Record<string, unknown> = {},
    documentType = 'article',
  ) => {
    const schemaType = workspace.schema.get(documentType)
    if (!isDocumentSchemaType(schemaType)) throw new Error('No such type')
    return planEdit({
      document: {
        _id: 'drafts.a',
        _type: documentType,
        _rev: '1',
        _createdAt: '',
        _updatedAt: '',
        ...value,
      },
      schemaType,
      currentUser: workspace.currentUser,
      patches,
    })
  }
  return {workspace, plan}
}

const LINKS = {links: [{_type: 'link', _key: 'k', label: 'fixed', code: 'x'}]}

describe('the rules of the form', () => {
  const refused: [string, CapabilityPatch, Record<string, unknown>?][] = [
    ['a read-only field', {set: {legacyId: 'x'}}],
    ['removing a read-only value', {unset: ['legacyId']}, {legacyId: 'x'}],
    ['a hidden field', {set: {subtitle: 'x'}}],
    ['a field in a hidden fieldset', {set: {inFieldset: 'x'}}],
    ['a read-only field inside a larger value', {set: {seo: {title: 'x', locked: 'y'}}}],
    ['a field locked by its own array item', {set: {'links[_key=="k"].code': 'y'}}, LINKS],
    ['an array item that holds a locked value', {unset: ['links[_key=="k"]']}, LINKS],
    ['the whole array around a locked value', {set: {links: []}}, LINKS],
  ]
  test.each(refused)('refuse %s', async (_, patch, value) => {
    const {plan} = await setup()
    expect(() => plan([patch], value)).toThrow(expect.objectContaining({code: 'READ_ONLY_FIELD'}))
  })

  const allowed: [string, CapabilityPatch[], Record<string, unknown>?][] = [
    ['a field that an earlier patch unlocks', [{set: {isOpen: true}}, {set: {subtitle: 'x'}}]],
    [
      'a larger value that keeps the locked one',
      [{set: {seo: {title: 'x', locked: 'y'}}}],
      {
        seo: {locked: 'y'},
      },
    ],
    ['a field in a hidden group that is also in "All fields"', [{set: {inHiddenGroup: 'x'}}]],
    [
      'a new array item',
      [
        {
          setIfMissing: {links: []},
          insert: {after: 'links[-1]', items: [{_type: 'link', label: 'new', code: 'c'}]},
        },
      ],
    ],
  ]
  test.each(allowed)('allow %s', async (_, patches, value) => {
    const {plan} = await setup()
    expect(plan(patches, value).hasChanges).toBe(true)
  })

  test('refuse everything when a rule fails', async () => {
    const {plan} = await setup()
    expect(() => plan([{set: {title: 'x'}}], {}, 'broken')).toThrow(/No such role/)
  })
})

describe('patches', () => {
  const invalid: [string, CapabilityPatch, Record<string, unknown>?][] = [
    ['an unknown field', {set: {nope: 1}}],
    ['a system field', {set: {_id: 'b'}}],
    ['a wildcard', {set: {'tags[*]': 'x'}}, {tags: ['a']}],
    ['a range', {unset: ['tags[0:2]']}, {tags: ['a']}],
    ['a filter', {unset: ['links[label=="fixed"]']}, LINKS],
    ['a deep search', {unset: ['..title']}],
    ['an array item that is not there', {set: {'tags[3]': 'x'}}, {tags: ['a']}],
    ['an insert in a missing array', {insert: {after: 'tags[-1]', items: ['x']}}],
    ['an insert next to an array', {insert: {after: 'tags', items: ['x']}}, {tags: ['a']}],
    ['adding to something else than a number', {inc: {title: 1}}, {title: 'x'}],
    ['an unknown item type', {set: {links: [{_type: 'nope', a: 1}]}}],
    ['two items with one key', {set: {links: [{_key: 'a'}, {_key: 'a'}]}}],
    ['an empty patch', {}],
  ]
  test.each(invalid)('refuse %s', async (_, patch, value) => {
    const {plan} = await setup()
    expect(() => plan([patch], value)).toThrow(expect.objectContaining({code: 'INVALID_INPUT'}))
  })

  test('are split into one operation per path, with keys added', async () => {
    const {plan} = await setup()
    const {steps} = plan(
      [
        {
          unset: ['title'],
          set: {'isOpen': true, 'links[0]': {_type: 'link', label: 'fixed', code: 'x'}},
        },
      ],
      {...LINKS, title: 'x', links: [{...LINKS.links[0], label: 'old'}]},
    )
    expect(steps).toMatchObject([
      {type: 'set', pathString: 'isOpen'},
      {type: 'set', pathString: 'links[0]', value: {_key: 'k'}},
      {type: 'unset', pathString: 'title'},
    ])
  })
})

describe('custom inputs', () => {
  test('are found on the field that changes, and nowhere else', async () => {
    const {workspace, plan} = await setup()
    expect(findCustomInput(workspace, plan([{set: {custom: 'x'}}]).changes)).toBe('custom')
    expect(findCustomInput(workspace, plan([{set: {title: 'x'}}]).changes)).toBeNull()
  })

  test('are found for the whole Studio, unless the plugin is known to be harmless', async () => {
    const components = {input: () => null}
    const own = await setup({form: {components}})
    const known = await setup({
      plugins: [{name: 'outer', plugins: [{name: '@sanity/assist', form: {components}}]}],
    })
    const other = await setup({plugins: [{name: 'other', form: {components}}]})
    const find = ({workspace, plan}: Awaited<ReturnType<typeof setup>>) =>
      findCustomInput(workspace, plan([{set: {title: 'x'}}]).changes)
    expect([own, known, other].map(find)).toEqual(['', null, ''])
  })
})
