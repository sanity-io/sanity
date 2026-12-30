import {firstValueFrom, toArray} from 'rxjs'
import {afterEach, describe, expect, test, vi} from 'vitest'

import {type CapabilityPatch, type DocumentServiceTarget} from '../../types'
import {createHttpError, createTestService, type TestServiceOptions} from './testDataset'
import {TEST_CONFIG} from './testSchema'

const PUBLISHED = {_id: 'a', _type: 'article', title: 'Published'}
const DRAFT = {_id: 'drafts.a', _type: 'article', title: 'Draft'}
const VERSION = {_id: 'versions.summer.a', _type: 'article', title: 'Summer'}
const SETTING = {_id: 's', _type: 'setting', title: 'Setting'}
const ARTICLE: DocumentServiceTarget = {documentId: 'a', documentType: 'article'}

const {signal} = new AbortController()

const setup = (options: Omit<TestServiceOptions, 'config'>) =>
  createTestService({config: TEST_CONFIG, ...options})

const setupEdit = async (
  options: Omit<TestServiceOptions, 'config'>,
  target: DocumentServiceTarget = ARTICLE,
) => {
  const context = await setup(options)
  const document = await context.service.resolve(target, {access: 'write', signal})
  const edit = (...patches: CapabilityPatch[]) => document.edit(patches)
  return {...context, document, edit}
}

afterEach(() => {
  vi.useRealTimers()
})

describe('resolve', () => {
  test('reads the draft, and saves what the user has typed first', async () => {
    const {service, commit} = await setup({documents: [PUBLISHED, DRAFT]})
    const document = await service.resolve(ARTICLE, {access: 'read', signal})

    expect(commit).toHaveBeenCalledOnce()
    expect(document).toMatchObject({
      id: 'a',
      type: 'article',
      version: 'drafts',
      current: {title: 'Draft'},
      published: {title: 'Published'},
      revision: 'drafts.a-1',
    })
  })

  test('includes what was typed so recently that the store still calls itself consistent', async () => {
    const {service, dataset, commit, reportCommit, isConsistent$} = await setup({
      documents: [DRAFT],
    })
    commit.mockImplementationOnce(() => {
      setTimeout(() => {
        isConsistent$.next(false)
        reportCommit()
        setTimeout(() => {
          dataset.put({...DRAFT, title: 'Typed', _rev: '2'})
          isConsistent$.next(true)
        })
      })
    })
    expect(await service.resolve(ARTICLE, {access: 'read', signal})).toMatchObject({
      current: {title: 'Typed'},
      revision: '2',
    })
  })

  test('finds the type when it is left out', async () => {
    const {service} = await setup({documents: [PUBLISHED]})
    const target = {documentId: 'drafts.a'}
    expect(await service.resolve(target, {access: 'read', signal})).toMatchObject({
      id: 'a',
      type: 'article',
      current: {title: 'Published'},
    })
  })

  test('reads the version the user has selected, or the one that is named', async () => {
    const {service} = await setup({
      documents: [DRAFT, VERSION],
      release: {state: 'active'},
      perspective: {bundle: 'summer'},
    })
    const selected = await service.resolve(ARTICLE, {access: 'write', signal})
    const named = await service.resolve({...ARTICLE, version: 'drafts'}, {access: 'write', signal})
    expect(selected).toMatchObject({version: 'summer', current: {title: 'Summer'}})
    expect(named).toMatchObject({version: 'drafts', current: {title: 'Draft'}})
  })

  test('reads what a release would show when the document is not in it', async () => {
    const {service} = await setup({documents: [DRAFT], release: {state: 'active'}})
    const target = {...ARTICLE, version: 'summer'}
    expect(await service.resolve(target, {access: 'read', signal})).toMatchObject({
      version: 'summer',
      current: {title: 'Draft'},
    })
  })

  test('reads changes that cannot be saved, but does not write on top of them', async () => {
    vi.useFakeTimers({toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval']})
    const {service} = await setup({documents: [DRAFT], isConsistent: false})
    const results = Promise.allSettled([
      service.resolve(ARTICLE, {access: 'read', signal}),
      service.resolve(ARTICLE, {access: 'write', signal}),
    ])
    await vi.advanceTimersByTimeAsync(10_000)
    expect(await results).toMatchObject([
      {value: {current: {title: 'Draft'}}},
      {reason: {code: 'TARGET_NOT_EDITABLE'}},
    ])
  })

  test('stops waiting when the call is cancelled', async () => {
    const abort = new AbortController()
    const {service} = await setup({documents: [DRAFT], isConsistent: false})
    const reading = service.resolve(ARTICLE, {access: 'read', signal: abort.signal})
    abort.abort(new Error('Cancelled'))
    await expect(reading).rejects.toThrow('Cancelled')
  })

  test.each([
    ['an id that is not one', {documentId: '*'}, 'INVALID_INPUT'],
    ['a version that is not one', {...ARTICLE, version: 'a.b'}, 'INVALID_INPUT'],
    ['two versions', {documentId: 'drafts.a', version: 'summer'}, 'INVALID_INPUT'],
    ['an unknown type', {documentId: 'a', documentType: 'nope'}, 'INVALID_INPUT'],
    ['another type', {documentId: 'a', documentType: 'setting'}, 'INVALID_INPUT'],
    ['an unknown document', {documentId: 'b'}, 'NOT_FOUND'],
    ['an unknown release', {...ARTICLE, version: 'winter'}, 'NOT_FOUND'],
  ])('rejects %s', async (_, target, code) => {
    const {service} = await setup({documents: [PUBLISHED]})
    await expect(service.resolve(target, {access: 'read', signal})).rejects.toMatchObject({code})
  })

  test('gives no document when none exists, and refuses to write to it', async () => {
    const {service} = await setup({})
    expect(await service.resolve(ARTICLE, {access: 'read', signal})).toMatchObject({
      current: null,
      revision: null,
    })
    await expect(service.resolve(ARTICLE, {access: 'write', signal})).rejects.toMatchObject({
      code: 'NOT_FOUND',
    })
  })

  test('rejects a revision that is not the approved one', async () => {
    const {service} = await setup({documents: [DRAFT]})
    const options = {access: 'write', signal} as const
    await service.resolve(ARTICLE, {...options, approval: {revision: 'drafts.a-1'}})
    await expect(
      service.resolve(ARTICLE, {...options, approval: {revision: 'old'}}),
    ).rejects.toMatchObject({code: 'STALE_REVISION'})
  })
})

describe('versions that cannot be edited', () => {
  const summer = {...ARTICLE, version: 'summer'}
  const cases: [string, Omit<TestServiceOptions, 'config'>, DocumentServiceTarget][] = [
    [
      'a selected variant',
      {documents: [DRAFT], perspective: {selectedVariantNames: ['b']}},
      ARTICLE,
    ],
    [
      'a variant document',
      {
        documents: [{...VERSION, _system: {variants: [{_key: 'v', _ref: 'v'}]}}],
        release: {state: 'active'},
      },
      summer,
    ],
    ['a scheduled release', {documents: [VERSION], release: {state: 'scheduled'}}, summer],
    ['a published release', {documents: [VERSION], release: {state: 'published'}}, summer],
    ['a document outside the release', {documents: [DRAFT], release: {state: 'active'}}, summer],
    [
      'a document that will be unpublished',
      {
        documents: [PUBLISHED, {...VERSION, _system: {delete: true}}],
        release: {state: 'active'},
      },
      summer,
    ],
    ['the published version', {documents: [PUBLISHED]}, {...ARTICLE, version: 'published'}],
    ['a document that is only in a release', {documents: [VERSION]}, ARTICLE],
    [
      'a live document with a draft',
      {documents: [SETTING, {...SETTING, _id: 'drafts.s'}]},
      {documentId: 's'},
    ],
    [
      'a type without the update action',
      {documents: [{_id: 'drafts.f', _type: 'frozen'}]},
      {documentId: 'f'},
    ],
  ]

  test.each(cases)('refuses %s', async (_, options, target) => {
    const {service} = await setup(options)
    await expect(service.resolve(target, {access: 'read', signal})).resolves.toBeDefined()
    await expect(service.resolve(target, {access: 'write', signal})).rejects.toMatchObject({
      code: 'TARGET_NOT_EDITABLE',
    })
  })

  test('allows a named version while a variant is selected', async () => {
    const {service} = await setup({
      documents: [DRAFT],
      perspective: {selectedVariantNames: ['b']},
    })
    const target = {...ARTICLE, version: 'drafts'}
    await expect(service.resolve(target, {access: 'write', signal})).resolves.toBeDefined()
  })
})

describe('edit', () => {
  test('changes the draft, locked to the revision that was checked', async () => {
    const {edit, dataset, document} = await setupEdit({documents: [PUBLISHED, DRAFT]})
    const {revision} = await edit({set: {title: 'New'}}, {set: {'seo.title': 'Seo'}})

    expect(dataset.get('drafts.a')).toMatchObject({
      title: 'New',
      seo: {title: 'Seo'},
      _rev: revision,
    })
    expect(dataset.get('a')).toMatchObject({title: 'Published'})
    expect(dataset.transactions).toEqual([
      {
        kind: 'mutate',
        transactionId: revision,
        body: [
          {patch: {id: 'drafts.a', ifRevisionID: 'drafts.a-1', set: {title: 'New'}}},
          {patch: {id: 'drafts.a', set: {'seo.title': 'Seo'}}},
        ],
      },
    ])
    expect(document.current).toMatchObject({title: 'Draft'})
  })

  test('makes a draft when there is only a published document', async () => {
    const {edit, dataset} = await setupEdit({documents: [PUBLISHED]})
    const {revision} = await edit({set: {title: 'New'}})
    expect(dataset.get('drafts.a')).toMatchObject({title: 'New', _rev: revision})
    expect(dataset.get('a')).toMatchObject({title: 'Published', _rev: 'a-1'})
  })

  test('changes the version in the release', async () => {
    const {edit, dataset} = await setupEdit(
      {documents: [DRAFT, VERSION], release: {state: 'active'}},
      {...ARTICLE, version: 'summer'},
    )
    await edit({set: {title: 'New'}})
    expect(dataset.get('versions.summer.a')).toMatchObject({title: 'New'})
    expect(dataset.get('drafts.a')).toMatchObject({title: 'Draft'})
  })

  test('writes nothing when nothing would change', async () => {
    const {edit, dataset} = await setupEdit({documents: [DRAFT]})
    expect(await edit({set: {title: 'Draft'}, unset: ['tags']})).toEqual({revision: 'drafts.a-1'})
    expect(dataset.transactions).toEqual([])
  })

  test('runs edits one after another, on the result of the one before', async () => {
    const {edit, dataset} = await setupEdit({documents: [{...DRAFT, count: 0}]})
    await Promise.all([edit({inc: {count: 1}}), edit({inc: {count: 1}})])
    expect(dataset.get('drafts.a')).toMatchObject({count: 2})
  })

  test('goes on after an edit that was refused', async () => {
    const {edit, dataset} = await setupEdit({documents: [DRAFT]})
    const results = await Promise.allSettled([
      edit({set: {legacyId: 'x'}}),
      edit({set: {title: 'New'}}),
    ])
    expect(results.map(({status}) => status)).toEqual(['rejected', 'fulfilled'])
    expect(dataset.get('drafts.a')).toMatchObject({title: 'New'})
  })

  test('checks again and retries when someone else saved first', async () => {
    const {edit, dataset} = await setupEdit({documents: [DRAFT]})
    dataset.beforeWrite.mockImplementationOnce(() =>
      dataset.put({...DRAFT, isOpen: true, _rev: 'theirs'}),
    )
    await edit({set: {title: 'New'}})
    expect(dataset.get('drafts.a')).toMatchObject({title: 'New', isOpen: true})
  })

  test('refuses on retry what the other change has locked', async () => {
    const {edit, dataset} = await setupEdit({documents: [{...DRAFT, isOpen: true}]})
    dataset.beforeWrite.mockImplementationOnce(() => dataset.put({...DRAFT, _rev: 'theirs'}))
    await expect(edit({set: {subtitle: 'New'}})).rejects.toMatchObject({code: 'READ_ONLY_FIELD'})
    expect(dataset.transactions).toEqual([])
  })

  test('gives up after three attempts', async () => {
    const {edit, dataset} = await setupEdit({documents: [DRAFT]})
    dataset.beforeWrite.mockImplementation(() =>
      dataset.put({...DRAFT, _rev: `theirs-${dataset.beforeWrite.mock.calls.length}`}),
    )
    await expect(edit({set: {title: 'New'}})).rejects.toMatchObject({code: 'STALE_REVISION'})
    expect(dataset.beforeWrite).toHaveBeenCalledTimes(3)
  })

  test('never retries an approved edit, but follows its own edits', async () => {
    const {service, dataset} = await setup({documents: [DRAFT]})
    const document = await service.resolve(ARTICLE, {
      access: 'write',
      approval: {revision: 'drafts.a-1'},
      signal,
    })
    await document.edit([{set: {title: 'One'}}])
    await document.edit([{set: {title: 'Two'}}])
    dataset.beforeWrite.mockImplementationOnce(() => dataset.put({...DRAFT, _rev: 'theirs'}))

    const stale = {code: 'STALE_REVISION'}
    await expect(document.edit([{set: {title: 'Three'}}])).rejects.toMatchObject(stale)
    await expect(document.edit([{set: {title: 'Three'}}])).rejects.toMatchObject(stale)
    expect(dataset.get('drafts.a')).toMatchObject({title: 'Draft'})
  })

  test('needs an approval for content that is public at once', async () => {
    const {service, dataset} = await setup({documents: [SETTING]})
    const target = {documentId: 's'}
    const document = await service.resolve(target, {access: 'write', signal})
    expect(document).toMatchObject({version: 'published', current: {title: 'Setting'}})
    const approved = await service.resolve(target, {
      access: 'write',
      approval: {revision: document.revision},
      signal,
    })
    await expect(document.edit([{set: {title: 'New'}}])).rejects.toMatchObject({
      code: 'CONFIRMATION_REQUIRED',
    })
    await approved.edit([{set: {title: 'New'}}])
    expect(dataset.get('s')).toMatchObject({title: 'New'})
  })

  test('refuses to write in a call that may only read', async () => {
    const {service} = await setup({documents: [DRAFT]})
    const document = await service.resolve(ARTICLE, {access: 'read', signal})
    const refusal = {code: 'WRITE_NOT_ALLOWED'}
    await expect(document.edit([{set: {title: 'New'}}])).rejects.toMatchObject(refusal)
    await expect(document.publish()).rejects.toMatchObject(refusal)
  })

  test('checks the grant for the document that would be written', async () => {
    const {edit} = await setupEdit({
      documents: [PUBLISHED],
      isGranted: (permission, document) => permission !== 'update' || document?._id !== 'drafts.a',
    })
    await expect(edit({set: {title: 'New'}})).rejects.toMatchObject({code: 'NO_PERMISSION'})
  })

  test('refuses a document that Canvas owns', async () => {
    const {edit} = await setupEdit({
      documents: [DRAFT],
      canvasLinks: [{studioDocumentId: 'drafts.a', isStudioDocumentEditable: false}],
    })
    await expect(edit({set: {title: 'New'}})).rejects.toMatchObject({code: 'TARGET_NOT_EDITABLE'})
  })

  test('lets a developer skip the rules of the form, but nothing else', async () => {
    const {document, dataset} = await setupEdit({documents: [DRAFT]})
    await document.edit([{set: {legacyId: 'x', undeclared: 1}}], {ignoreReadOnly: true})
    expect(dataset.get('drafts.a')).toMatchObject({legacyId: 'x', undeclared: 1})
    await expect(
      document.edit([{set: {_type: 'setting'}}], {ignoreReadOnly: true}),
    ).rejects.toMatchObject({code: 'INVALID_INPUT'})
  })

  test.each([
    [400, 'INVALID_INPUT'],
    [403, 'NO_PERMISSION'],
    [429, 'RATE_LIMITED'],
  ])('reports a %s as blocked', async (statusCode, code) => {
    const {edit, dataset} = await setupEdit({documents: [DRAFT]})
    dataset.mutate.mockRejectedValueOnce(createHttpError(statusCode))
    await expect(edit({set: {title: 'New'}})).rejects.toMatchObject({code, status: 'blocked'})
  })

  test('counts a lost response as success when the change shows up', async () => {
    const {edit, dataset} = await setupEdit({documents: [DRAFT]})
    dataset.mutate.mockImplementationOnce(async (_, options) => {
      dataset.put({...DRAFT, title: 'New', _rev: options?.transactionId})
      throw new TypeError('Failed to fetch')
    })
    const {revision} = await edit({set: {title: 'New'}})
    expect(dataset.get('drafts.a')?._rev).toBe(revision)
  })

  test('keeps its result when the Studio loses the document after saving', async () => {
    const {edit, dataset} = await setupEdit({documents: [DRAFT]})
    dataset.mutate.mockImplementationOnce(async () => {
      dataset.documents$.error(new Error('Lost the listener'))
    })
    expect(await edit({set: {title: 'New'}})).toEqual({revision: expect.any(String)})
  })

  test('says so when the change may or may not have been saved', async () => {
    vi.useFakeTimers({toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval']})
    const {edit, dataset} = await setupEdit({documents: [DRAFT]})
    dataset.mutate.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const [result] = await Promise.all([
      Promise.allSettled([edit({set: {title: 'New'}})]),
      vi.advanceTimersByTimeAsync(5_000),
    ])
    expect(result).toMatchObject([{reason: {code: 'RUN_FAILED', status: 'unknown'}}])
  })

  test('stops before writing when the call is cancelled', async () => {
    const abort = new AbortController()
    const {service, dataset} = await setup({documents: [DRAFT]})
    const document = await service.resolve(ARTICLE, {access: 'write', signal: abort.signal})
    abort.abort(new Error('Cancelled'))
    await expect(document.edit([{set: {title: 'New'}}])).rejects.toThrow('Cancelled')
    expect(dataset.transactions).toEqual([])
  })
})

describe('publish', () => {
  test('needs an approval', async () => {
    const {document} = await setupEdit({documents: [DRAFT]})
    await expect(document.publish()).rejects.toMatchObject({code: 'CONFIRMATION_REQUIRED'})
  })
})

describe('create', () => {
  test('creates a draft from the template, and returns it ready to edit', async () => {
    const {service, dataset} = await setup({})
    const document = await service.create({
      documentId: 'new',
      templateId: 'article-with-title',
      templateParameters: {title: 'Hello'},
      value: {isOpen: true, subtitle: 'Sub', links: [{_type: 'link', label: 'One'}]},
    })
    expect(document).toMatchObject({id: 'new', type: 'article', version: 'drafts'})
    expect(dataset.get('drafts.new')).toMatchObject({
      title: 'Hello',
      legacyId: 'from-template',
      subtitle: 'Sub',
      links: [{label: 'One', _key: expect.any(String)}],
    })
    await document.edit([{set: {title: 'Changed'}}])
    expect(dataset.get('drafts.new')).toMatchObject({title: 'Changed'})
  })

  test.each([
    ['a template that is not offered', {templateId: 'nope'}, 'INVALID_INPUT'],
    ['a template that fails', {templateId: 'article-failing'}, 'INVALID_INPUT'],
    ['a draft id', {templateId: 'article', documentId: 'drafts.b'}, 'INVALID_INPUT'],
    ['a system field', {templateId: 'article', value: {_type: 'x'}}, 'INVALID_INPUT'],
    ['an unknown field', {templateId: 'article', value: {nope: 1}}, 'INVALID_INPUT'],
    ['a locked field', {templateId: 'article', value: {legacyId: 'x'}}, 'READ_ONLY_FIELD'],
    ['a hidden field', {templateId: 'article', value: {subtitle: 'x'}}, 'READ_ONLY_FIELD'],
    ['an id that is taken', {templateId: 'article', documentId: 'a'}, 'ALREADY_EXISTS'],
    ['a type with live edit', {templateId: 'setting'}, 'CONFIRMATION_REQUIRED'],
    ['a type without the create action', {templateId: 'frozen'}, 'TARGET_NOT_EDITABLE'],
  ])('refuses %s', async (_, options, code) => {
    const {service, dataset} = await setup({documents: [VERSION]})
    await expect(service.create(options)).rejects.toMatchObject({code})
    expect(dataset.transactions).toEqual([])
  })

  test('does not claim that nothing was saved when the new draft cannot be read back', async () => {
    const {service, dataset, readFacts} = await setup({})
    dataset.action.mockImplementationOnce(async (_, options) => {
      dataset.put({...DRAFT, _id: 'drafts.new', _rev: options?.transactionId})
      readFacts.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    })
    await expect(service.create({templateId: 'article', documentId: 'new'})).rejects.toMatchObject({
      status: 'unknown',
      message: expect.stringContaining('"new" was created'),
    })
  })

  test('refuses an id that is taken in the meantime', async () => {
    const {service, dataset} = await setup({})
    dataset.beforeWrite.mockImplementationOnce(() => dataset.put(DRAFT))
    await expect(service.create({templateId: 'article', documentId: 'a'})).rejects.toMatchObject({
      code: 'ALREADY_EXISTS',
    })
  })

  test('refuses without the grant, and outside drafts', async () => {
    const denied = await setup({isGranted: (permission) => permission !== 'create'})
    const inRelease = await setup({perspective: {bundle: 'summer'}})
    await expect(denied.service.create({templateId: 'article'})).rejects.toMatchObject({
      code: 'NO_PERMISSION',
    })
    await expect(inRelease.service.create({templateId: 'article'})).rejects.toMatchObject({
      code: 'TARGET_NOT_EDITABLE',
    })
  })
})

describe('observe', () => {
  test('follows the document in the selected version', async () => {
    const {service, dataset} = await setup({documents: [DRAFT]})
    const seen = firstValueFrom(
      service.observe({documentId: 'a', documentType: 'article'}).pipe(toArray()),
    )
    dataset.put({...DRAFT, title: 'New', _rev: '2'})
    dataset.put({_id: 'other', _type: 'article'})
    dataset.documents$.complete()
    expect((await seen).map((snapshot) => snapshot?.current?.title)).toEqual(['Draft', 'New'])
  })
})
