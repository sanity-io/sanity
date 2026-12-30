import {type ReleaseDocument} from '@sanity/client'
import {defineField, defineType} from '@sanity/types'
import {NEVER} from 'rxjs'
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {getMockWorkspace} from '../../../../../test/testUtils/getMockWorkspaceFromConfig'
import {type DocumentActionsResolver, type SingleWorkspace} from '../../../config/types'
import {perspectiveContextValueMock} from '../../../perspective/__mocks__/usePerspective.mock'
import {type DocumentStore} from '../../../store/document/document-store'
import {type GrantsStore} from '../../../store/grants/types'
import {defineCapability} from '../../defineCapability'
import {CapabilityError} from '../../errors'
import {requiredField} from '../../input/requiredField'
import {getCapabilityDocumentAction} from '../../surfaces/documentAction'
import {
  type Capability,
  type CapabilityDefinition,
  type CapabilityTarget,
  type CapabilityTargetDocument,
  type ConfirmationDecision,
  type RunCapabilityOptions,
  type WebMcpRuntime,
  type WebMcpStudioState,
} from '../../types'
import {createRegistry} from '../createRegistry'
import {runCapability} from '../runCapability'

const input = [
  requiredField(defineField({name: 'reviewer', type: 'string'})),
  defineField({name: 'dueDate', title: 'Due', type: 'date', initialValue: '2027-01-05'}),
]
const base = {name: 'review', title: 'Review', description: 'Reviews.'}
const target = {documentId: 'drafts.a'}

const createDocument = (
  overrides: Partial<CapabilityTargetDocument> = {},
): CapabilityTargetDocument => ({
  id: 'a',
  type: 'author',
  version: 'drafts',
  current: null,
  draft: null,
  published: null,
  revision: 'r1',
  edit: vi.fn().mockResolvedValue({revision: 'r2'}),
  publish: vi.fn().mockResolvedValue({revision: 'r3'}),
  ...overrides,
})

const defineForDocument = (
  overrides: Partial<CapabilityDefinition<typeof input, 'document'>> = {},
) => defineCapability({...base, target: 'document', input, run: vi.fn(() => 'done'), ...overrides})

const defineForStudio = (overrides: Partial<CapabilityDefinition<[], 'studio'>> = {}) =>
  defineCapability({
    ...base,
    target: 'studio',
    effect: 'modifies',
    run: vi.fn(() => 'done'),
    ...overrides,
  })

interface SetupOptions {
  config?: Partial<SingleWorkspace>
  decision?: ConfirmationDecision
  document?: CapabilityTargetDocument
  releases?: ReleaseDocument[]
}

const setup = async (
  capability: Capability,
  {config, decision = 'approved', document = createDocument(), releases = []}: SetupOptions = {},
) => {
  const workspace = await getMockWorkspace({config: {capabilities: [capability], ...config}})
  const resolve = vi.fn<WebMcpRuntime['documents']['resolve']>().mockResolvedValue(document)
  const request = vi
    .fn<WebMcpRuntime['confirmation']['request']>()
    .mockImplementation(async () => decision)
  const runtime: WebMcpRuntime = {
    getStudioState: () => ({
      workspace,
      perspective: perspectiveContextValueMock,
      releases: new Map(releases.map((release) => [release._id, release])),
      router: {} as WebMcpStudioState['router'],
    }),
    documentStore: {} as DocumentStore,
    grantsStore: {} as GrantsStore,
    documents: {resolve, observe: vi.fn(), create: vi.fn()},
    confirmation: {pending$: NEVER, request},
    runCapability: vi.fn(),
    openDocuments: createRegistry(),
    componentTools: createRegistry(),
  }
  const onAgentChange = vi.fn()
  const controller = new AbortController()

  return {
    controller,
    document,
    onAgentChange,
    request,
    resolve,
    workspace,
    call: (options: Partial<RunCapabilityOptions<[], CapabilityTarget, unknown>> = {}) =>
      runCapability(
        runtime,
        {
          capability,
          surface: 'agent',
          input: {reviewer: 'sam'},
          target,
          signal: controller.signal,
          ...options,
        },
        {onAgentChange},
      ),
  }
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('finding the capability', () => {
  test('runs the version the workspace has under the same name', async () => {
    const replacement = defineForStudio({run: () => 'replaced'})
    const {call} = await setup(replacement)

    expect(await call({capability: defineForStudio(), input: {}})).toEqual({
      status: 'completed',
      result: 'replaced',
    })
  })

  test.each([
    ['is not in the workspace', []],
    ['has several replacements', [defineForStudio(), defineForStudio()]],
  ])('refuses a capability that %s', async (_label, capabilities) => {
    const {call} = await setup(defineForStudio(), {config: {capabilities}})

    expect(await call({capability: defineForStudio(), input: {}})).toMatchObject({
      status: 'blocked',
      code: 'REMOVED_BY_STUDIO',
    })
  })
})

describe('the document', () => {
  test.each([
    ['none', 'read'],
    ['modifies', 'write'],
  ] as const)('is resolved for effect %s with access %s', async (effect, access) => {
    const {call, controller, resolve} = await setup(defineForDocument({effect}))
    await call()

    expect(resolve).toHaveBeenCalledExactlyOnceWith(target, {
      access,
      approval: undefined,
      signal: controller.signal,
    })
  })

  test('has to be of a supported type', async () => {
    const capability = defineForDocument({documentTypes: ['article']})
    const {call} = await setup(capability)

    expect(await call()).toMatchObject({status: 'blocked', code: 'INVALID_INPUT'})
    expect(capability.run).not.toHaveBeenCalled()
  })

  test('is required', async () => {
    const {call} = await setup(defineForDocument())

    expect(await call({target: undefined})).toMatchObject({code: 'INVALID_INPUT'})
  })

  test('passes on why it cannot be used, before anyone is asked', async () => {
    const {call, request, resolve} = await setup(defineForDocument())
    resolve.mockRejectedValue(new CapabilityError('NO_PERMISSION', 'No'))

    expect(await call()).toEqual({status: 'blocked', code: 'NO_PERMISSION', message: 'No'})
    expect(request).not.toHaveBeenCalled()
  })
})

describe('the document action', () => {
  const removeAll = {document: {actions: () => []}}

  test('is followed by agents', async () => {
    const {call} = await setup(defineForDocument({effect: 'modifies'}), {config: removeAll})

    expect(await call()).toMatchObject({status: 'blocked', code: 'REMOVED_BY_STUDIO'})
    expect(await call({surface: 'component'})).toMatchObject({status: 'completed'})
  })

  test('is not followed when the capability has none', async () => {
    const capability = defineForDocument({effect: 'modifies', surfaces: {documentAction: false}})
    const {call} = await setup(capability, {config: removeAll})

    expect(await call()).toMatchObject({status: 'completed'})
  })

  const scheduledDraft = {
    _id: '_.releases.rScheduled',
    metadata: {cardinality: 'one'},
  } as ReleaseDocument

  test.each([
    ['drafts', 'draft', undefined],
    ['published', 'published', undefined],
    ['rSummer', 'version', 'rSummer'],
    ['rScheduled', 'scheduled-draft', 'rScheduled'],
  ])('is looked up for %s as the pane does', async (version, versionType, releaseId) => {
    const capability = defineForDocument({effect: 'modifies'})
    const actions = vi.fn(() => [getCapabilityDocumentAction(capability)!])
    const {call} = await setup(capability, {
      config: {document: {actions}},
      document: createDocument({version}),
      releases: [scheduledDraft],
    })
    await call()

    expect(actions).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({documentId: 'a', schemaType: 'author', versionType, releaseId}),
    )
  })
})

describe('the document action of a type with live edit', () => {
  test('is found when the Studio offers it for drafts only', async () => {
    const liveType = defineType({
      name: 'author',
      type: 'document',
      liveEdit: true,
      fields: [defineField({name: 'name', type: 'string'})],
    })
    const capability = defineForDocument({effect: 'modifies'})
    const actions = vi.fn<DocumentActionsResolver>((_previous, {versionType}) =>
      versionType === 'draft' ? [getCapabilityDocumentAction(capability)!] : [],
    )
    const {call} = await setup(capability, {
      config: {schema: {types: [liveType]}, document: {actions}},
      document: createDocument({version: 'published'}),
    })

    expect(await call()).toMatchObject({status: 'completed'})
  })
})

describe('input and checks', () => {
  test('refuses invalid input before it runs a check', async () => {
    const check = vi.fn(() => ({available: true}) as const)
    const {call} = await setup(defineForDocument({check}))

    expect(await call({input: {}})).toMatchObject({
      status: 'blocked',
      code: 'INVALID_INPUT',
      message: expect.stringContaining('"reviewer"'),
    })
    expect(check).not.toHaveBeenCalled()
  })

  test('gives a check the complete input, the document and the user', async () => {
    const check = vi.fn(() => ({available: false, code: 'EMBARGOED', message: 'Later'}) as const)
    const {call, request, workspace} = await setup(defineForDocument({check}))

    expect(await call()).toEqual({status: 'blocked', code: 'EMBARGOED', message: 'Later'})
    expect(check).toHaveBeenCalledWith({
      input: {reviewer: 'sam', dueDate: '2027-01-05'},
      document: expect.objectContaining({id: 'a'}),
      currentUser: workspace.currentUser,
    })
    expect(request).not.toHaveBeenCalled()
  })

  test('applies the stricter check to agents only', async () => {
    const check = () => ({available: false, code: 'REASON_REQUIRED', message: 'Why?'}) as const
    const {call} = await setup(defineForDocument({effect: 'modifies', surfaces: {agent: {check}}}))

    expect(await call()).toMatchObject({status: 'blocked', code: 'REASON_REQUIRED'})
    expect(await call({surface: 'documentAction'})).toMatchObject({status: 'completed'})
  })

  test('does not run when a check fails with an error', async () => {
    const run = vi.fn()
    const check = () => {
      throw new Error('Oops')
    }
    const {call} = await setup(defineForStudio({check, run}))

    expect(await call({input: {}})).toMatchObject({
      status: 'blocked',
      code: 'RUN_FAILED',
      message: expect.stringContaining('Oops'),
    })
    expect(run).not.toHaveBeenCalled()
  })
})

describe('confirmation', () => {
  test('shows what will be used', async () => {
    const {call, controller, document, request} = await setup(defineForDocument())
    await call()

    expect(request).toHaveBeenCalledExactlyOnceWith(
      {
        title: 'Review',
        surface: 'agent',
        input: [
          {title: 'Reviewer', type: 'string', value: 'sam'},
          {title: 'Due', type: 'date', value: '2027-01-05'},
        ],
        document,
      },
      {signal: controller.signal},
    )
  })

  test('is only for consequential capabilities', async () => {
    const {call, request} = await setup(defineForDocument({effect: 'modifies'}))
    await call()

    expect(request).not.toHaveBeenCalled()
  })

  test.each([
    ['declined', 'USER_DECLINED'],
    ['timed_out', 'CONFIRMATION_TIMED_OUT'],
    ['unavailable', 'CONFIRMATION_UNAVAILABLE'],
  ] as const)('does not run when the answer is %s', async (decision, code) => {
    const capability = defineForDocument()
    const {call, onAgentChange} = await setup(capability, {decision})

    expect(await call()).toMatchObject({status: 'blocked', code})
    expect(capability.run).not.toHaveBeenCalled()
    expect(onAgentChange).not.toHaveBeenCalled()
  })

  test('is bound to the version and revision that were shown', async () => {
    const run = vi.fn(async ({document}: {document: CapabilityTargetDocument}) =>
      document.publish(),
    )
    const {call, controller, resolve} = await setup(defineForDocument({run}))
    const approved = createDocument()
    resolve.mockResolvedValueOnce(createDocument({version: 'rSummer'}))
    resolve.mockResolvedValueOnce(approved)
    await call()

    expect(resolve).toHaveBeenLastCalledWith(
      {documentId: 'a', documentType: 'author', version: 'rSummer'},
      {access: 'write', approval: {revision: 'r1'}, signal: controller.signal},
    )
    expect(approved.publish).toHaveBeenCalledOnce()
  })

  test('does not run when the document changed meanwhile', async () => {
    const capability = defineForDocument()
    const {call, resolve} = await setup(capability)
    resolve.mockResolvedValueOnce(createDocument())
    resolve.mockRejectedValueOnce(new CapabilityError('STALE_REVISION', 'Changed'))

    expect(await call()).toMatchObject({status: 'blocked', code: 'STALE_REVISION'})
    expect(capability.run).not.toHaveBeenCalled()
  })

  test('is followed by another check', async () => {
    const run = vi.fn()
    const check = vi
      .fn()
      .mockReturnValueOnce({available: true})
      .mockReturnValueOnce({available: false, code: 'LOCKED', message: 'Locked'})
    const {call} = await setup(defineForStudio({effect: 'consequential', check, run}))

    expect(await call({input: {}})).toMatchObject({status: 'blocked', code: 'LOCKED'})
    expect(run).not.toHaveBeenCalled()
  })
})

describe('running', () => {
  test('completes and reports what an agent changed', async () => {
    const {call, document, onAgentChange} = await setup(defineForDocument({effect: 'modifies'}))

    expect(await call()).toEqual({status: 'completed', result: 'done'})
    expect(onAgentChange).toHaveBeenCalledExactlyOnceWith({title: 'Review', document})
  })

  test.each([
    ['a read', 'none', 'agent'],
    ['the user', 'modifies', 'component'],
  ] as const)('does not report %s as a change by an agent', async (_label, effect, surface) => {
    const {call, onAgentChange} = await setup(defineForDocument({effect}))
    await call({surface})

    expect(onAgentChange).not.toHaveBeenCalled()
  })

  const failWith = (error: unknown) => () => {
    throw error
  }

  test('passes on the status of a CapabilityError', async () => {
    const blocked = new CapabilityError('EMBARGOED', 'Later')
    const unknown = new CapabilityError('TIMED_OUT', 'Maybe', {status: 'unknown'})
    const first = await setup(defineForStudio({run: failWith(blocked)}))
    const second = await setup(defineForStudio({run: failWith(unknown)}))

    expect(await first.call({input: {}})).toEqual(blocked.toOutcome())
    expect(await second.call({input: {}})).toEqual(unknown.toOutcome())
  })

  test.each([
    ['none', 'blocked'],
    ['modifies', 'unknown'],
    ['consequential', 'unknown'],
  ] as const)('reports any other error for effect %s as %s', async (effect, status) => {
    const {call} = await setup(defineForStudio({effect, run: failWith(new Error('Oops'))}))

    expect(await call({input: {}})).toMatchObject({
      status,
      code: 'RUN_FAILED',
      message: expect.stringContaining('Oops'),
    })
  })

  const embargoed = new CapabilityError('EMBARGOED', 'Later')

  test('counts every error after a saved edit as unknown', async () => {
    const {call} = await setup(
      defineForDocument({
        effect: 'modifies',
        run: async ({document}) => {
          await document.edit([{set: {name: 'x'}}])
          throw embargoed
        },
      }),
    )

    expect(await call()).toMatchObject({status: 'unknown', code: 'EMBARGOED'})
  })

  test('counts an error as unknown while another edit is in progress', async () => {
    const edit = vi.fn(() => new Promise<{revision: string}>(() => {}))
    const {call} = await setup(
      defineForDocument({
        effect: 'modifies',
        run: ({document}) => Promise.all([document.edit([]), Promise.reject(embargoed)]),
      }),
      {document: createDocument({edit})},
    )

    expect(await call()).toMatchObject({status: 'unknown', code: 'EMBARGOED'})
  })

  test('stays blocked when the only edit was blocked', async () => {
    const edit = vi.fn().mockRejectedValue(new CapabilityError('READ_ONLY_FIELD', 'No'))
    const {call} = await setup(
      defineForDocument({effect: 'modifies', run: ({document}) => document.edit([])}),
      {document: createDocument({edit})},
    )

    expect(await call()).toEqual({status: 'blocked', code: 'READ_ONLY_FIELD', message: 'No'})
  })

  test('tracks edits of other documents, which have no approval', async () => {
    const {call, controller, resolve} = await setup(
      defineForStudio({
        run: async (_context, {getDocument}) => {
          const other = await getDocument({documentId: 'b'})
          await other.edit([])
          throw embargoed
        },
      }),
    )

    expect(await call({input: {}})).toMatchObject({status: 'unknown'})
    expect(resolve).toHaveBeenCalledExactlyOnceWith(
      {documentId: 'b'},
      {access: 'write', signal: controller.signal},
    )
  })

  test('can read another document that cannot be edited', async () => {
    const {call, resolve} = await setup(
      defineForStudio({
        run: async (_context, {getDocument}) => (await getDocument({documentId: 'b'})).revision,
      }),
    )
    resolve.mockRejectedValueOnce(new CapabilityError('TARGET_NOT_EDITABLE', 'Locked'))

    expect(await call({input: {}})).toEqual({status: 'completed', result: 'r1'})
    expect(resolve).toHaveBeenLastCalledWith(
      {documentId: 'b'},
      expect.objectContaining({access: 'read'}),
    )
  })
})

describe('cancelling', () => {
  test('changes nothing before the capability runs', async () => {
    const run = vi.fn()
    const {call, controller, request} = await setup(defineForStudio({effect: 'consequential', run}))
    request.mockImplementation(async () => {
      controller.abort()
      return 'approved'
    })

    expect(await call({input: {}})).toMatchObject({status: 'blocked', code: 'ABORTED'})
    expect(run).not.toHaveBeenCalled()
  })

  test('has an unknown outcome while the capability runs, which receives the signal', async () => {
    const {call, controller} = await setup(
      defineForStudio({
        run: (_context, {signal}) => {
          controller.abort()
          signal.throwIfAborted()
        },
      }),
    )

    expect(await call({input: {}})).toMatchObject({status: 'unknown', code: 'ABORTED'})
  })
})
