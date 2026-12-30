import {defineField, type SanityDocument} from '@sanity/types'
import {act, render, screen, waitFor, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {NEVER} from 'rxjs'
import {
  DocumentDivergencesContext,
  type DocumentDivergencesContextValue,
  PerspectiveContext,
  WebMcpRuntimeContext,
} from 'sanity/_singletons'
import {afterEach, beforeAll, beforeEach, describe, expect, test, vi} from 'vitest'

import {getMockWorkspace} from '../../../../../test/testUtils/getMockWorkspaceFromConfig'
import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {
  type DocumentActionComponent,
  type DocumentActionProps,
} from '../../../config/document/actions'
import {type DivergenceNavigatorState} from '../../../divergence/divergenceNavigator'
import {studioDefaultLocaleResources} from '../../../i18n/bundles/studio'
import {perspectiveContextValueMock} from '../../../perspective/__mocks__/usePerspective.mock'
import {type PerspectiveContextValue} from '../../../perspective/types'
import {type DocumentStore} from '../../../store/document/document-store'
import {type GrantsStore} from '../../../store/grants/types'
import {defineCapability} from '../../defineCapability'
import {webmcpUsEnglishLocaleBundle} from '../../i18n'
import {requiredField} from '../../input/requiredField'
import {createRegistry} from '../../runtime/createRegistry'
import {
  type Capability,
  type CapabilityDefinition,
  type CapabilityOutcome,
  type WebMcpRuntime,
  type WebMcpStudioState,
} from '../../types'
import {useCapabilityDocumentAction} from '../useCapabilityDocumentAction'

const base = {name: 'embargo', title: 'Set embargo', description: 'Sets an embargo.'}
const fields = [
  requiredField(defineField({name: 'reason', type: 'string'})),
  defineField({name: 'channel', type: 'string', initialValue: 'web'}),
  defineField({name: 'source', type: 'string', readOnly: true, initialValue: 'studio'}),
]
const published: SanityDocument = {
  _id: 'a',
  _type: 'author',
  _rev: 'r1',
  _createdAt: '2027-01-01T00:00:00Z',
  _updatedAt: '2027-01-01T00:00:00Z',
}
const actionProps = {
  id: 'a',
  type: 'author',
  scopeId: undefined,
  draft: null,
  published,
  version: null,
  liveEdit: false,
  liveEditSchemaType: false,
  ready: true,
  release: undefined,
  transactionSyncLock: null,
  revision: undefined,
  initialValueResolved: true,
} as DocumentActionProps

/** The pane provides this around its actions. */
const divergences: DocumentDivergencesContextValue = {
  enabled: true,
  sessionId: 'session',
  focusDivergence: () => {},
  blurDivergence: () => {},
  blurFocusedDivergence: () => {},
  state: {
    divergences: [],
    focusedDivergence: undefined,
    previousDivergence: undefined,
    nextDivergence: undefined,
    state: 'ready',
    upstreamId: undefined,
  } as Partial<DivergenceNavigatorState> as DivergenceNavigatorState,
}

const defineSimple = (overrides: Partial<CapabilityDefinition<[], 'document'>> = {}) =>
  defineCapability({
    ...base,
    target: 'document',
    effect: 'modifies',
    run: () => null,
    ...overrides,
  })

const defineWithInput = () =>
  defineCapability({
    ...base,
    target: 'document',
    effect: 'modifies',
    input: fields,
    run: () => null,
  })

interface ActionButtonProps {
  capability: Capability
  actionProps: DocumentActionProps
}

const ActionButton = ({capability, actionProps: props}: ActionButtonProps) => {
  const description = useCapabilityDocumentAction(capability, props)
  const dialog = description?.dialog
  return (
    <>
      <button
        disabled={Boolean(description?.disabled)}
        onClick={() => description?.onHandle?.()}
        title={typeof description?.title === 'string' ? description.title : undefined}
        type="button"
      >
        Action
      </button>
      {dialog && dialog.type === 'custom' && dialog.component}
    </>
  )
}

interface SetupOptions {
  props?: Partial<DocumentActionProps>
  perspective?: Partial<PerspectiveContextValue>
  outcome?: CapabilityOutcome
  isLoaded?: boolean
}

const setup = async (
  capability: Capability,
  {
    props,
    perspective,
    outcome = {status: 'completed', result: null},
    isLoaded = true,
  }: SetupOptions = {},
) => {
  const TestProvider = await createTestProvider({
    config: {capabilities: [capability]},
    resources: [studioDefaultLocaleResources, webmcpUsEnglishLocaleBundle],
  })
  const workspace = await getMockWorkspace({config: {capabilities: [capability]}})
  const run = vi.fn<WebMcpRuntime['runCapability']>().mockResolvedValue(outcome)
  const runtime: WebMcpRuntime = {
    getStudioState: () => ({workspace}) as WebMcpStudioState,
    documentStore: {} as DocumentStore,
    grantsStore: {} as GrantsStore,
    documents: {resolve: vi.fn(), observe: vi.fn(), create: vi.fn()},
    confirmation: {pending$: NEVER, request: vi.fn()},
    runCapability: run as WebMcpRuntime['runCapability'],
    openDocuments: createRegistry(),
    componentTools: createRegistry(),
  }

  const renderPane = (changed: Partial<DocumentActionProps> = {}) => (
    <TestProvider>
      <PerspectiveContext value={{...perspectiveContextValueMock, ...perspective}}>
        <DocumentDivergencesContext value={divergences}>
          <WebMcpRuntimeContext value={isLoaded ? runtime : null}>
            <ActionButton
              capability={capability}
              actionProps={{...actionProps, ...props, ...changed}}
            />
          </WebMcpRuntimeContext>
        </DocumentDivergencesContext>
      </PerspectiveContext>
    </TestProvider>
  )
  const {rerender} = render(renderPane())
  const changeProps = (changed: Partial<DocumentActionProps>) => rerender(renderPane(changed))
  return {run, changeProps, button: screen.getByRole('button', {name: 'Action'})}
}

const openForm = async (button: HTMLElement) => {
  // oxlint-disable-next-line testing-library/no-unnecessary-act -- the form suspends on its chunk; React only resumes it inside an awaited act
  await act(async () => {
    await userEvent.click(button)
  })
  const dialog = await screen.findByTestId('webmcp-input')
  const [reason] = await within(dialog).findAllByRole('textbox')
  return {dialog, reason}
}

const submit = (dialog: HTMLElement) =>
  userEvent.click(within(dialog).getByTestId('confirm-button'))

beforeAll(async () => {
  // Without this the first test that opens the form also waits for the chunk to compile
  await import('../InputDialog.lazy')
})

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('an action without input', () => {
  test.each([
    ['drafts', {}, {}],
    ['published', {liveEditSchemaType: true}, {selectedPerspectiveName: 'published'}],
    ['rSummer', {scopeId: 'rSummer', version: published}, {}],
  ] as const)('runs for %s, the version in the pane', async (version, props, perspective) => {
    const {run, button} = await setup(defineSimple(), {props, perspective})
    await userEvent.click(button)

    expect(run).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        surface: 'documentAction',
        input: {},
        target: {documentId: 'a', documentType: 'author', version},
      }),
    )
    expect((await screen.findAllByText('“Set embargo” is done')).length).toBeGreaterThan(0)
  })

  test.each([
    ['the runtime loads', {isLoaded: false}],
    ['the document loads', {props: {ready: false}}],
    ['the initial value loads', {props: {initialValueResolved: false}}],
  ])('is disabled while %s', async (_label, options) => {
    expect((await setup(defineSimple(), options)).button).toBeDisabled()
  })

  test.each([
    ['the published version', {perspective: {selectedPerspectiveName: 'published' as const}}],
    ['a document that is not in the release', {props: {scopeId: 'rSummer'}}],
    ['a variant', {perspective: {selectedVariantNames: ['vip']}}],
    ['a live document with a draft', {props: {liveEditSchemaType: true, draft: published}}],
  ])('cannot change %s', async (_label, options) => {
    const {button} = await setup(defineSimple(), options)

    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('title', 'This cannot change the version you are viewing')
  })

  test('waits for a new document to be saved', async () => {
    const {button} = await setup(defineSimple(), {props: {published: null}})

    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('title', 'This document has no content yet')
  })

  test('may read the published version', async () => {
    const {button} = await setup(defineSimple({effect: 'none'}), {
      perspective: {selectedPerspectiveName: 'published'},
    })

    expect(button).toBeEnabled()
  })

  test('is disabled with the reason of the check', async () => {
    const check = vi.fn(() => ({available: false, code: 'LIVE', message: 'Already live'}) as const)
    const {button} = await setup(defineSimple({check}))

    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('title', 'Already live')
    expect(check).toHaveBeenCalledWith(
      expect.objectContaining({
        input: {},
        document: expect.objectContaining({id: 'a', version: 'drafts', revision: 'r1'}),
      }),
    )
  })

  test('is disabled when the check throws', async () => {
    const {button} = await setup(
      defineSimple({
        check: () => {
          throw new Error('Broken check')
        },
      }),
    )

    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('title', 'Broken check')
  })

  test.each([
    ['blocked', 'did not run', {status: 'blocked', code: 'LOCKED', message: 'Why'}],
    ['needs_user', 'needs you to finish it', {status: 'needs_user', message: 'Why'}],
    [
      'unknown',
      'failed and may have changed something',
      {status: 'unknown', code: 'RUN_FAILED', message: 'Why'},
    ],
  ] as const)('says why the outcome is %s', async (_status, title, outcome) => {
    const {button} = await setup(defineSimple(), {outcome: outcome as CapabilityOutcome})
    await userEvent.click(button)

    expect((await screen.findAllByText(`“Set embargo” ${title}`)).length).toBeGreaterThan(0)
    expect(screen.getAllByText('Why').length).toBeGreaterThan(0)
  })

  test('says nothing when the user declined', async () => {
    const {button, run} = await setup(defineSimple(), {
      outcome: {status: 'blocked', code: 'USER_DECLINED', message: 'Declined'},
    })
    await userEvent.click(button)

    await waitFor(() => expect(run).toHaveBeenCalled())
    await waitFor(() => expect(button).toBeEnabled())
    expect(screen.queryByText('“Set embargo” did not run')).not.toBeInTheDocument()
  })
})

describe('an action with input', () => {
  test('asks for it, starting from the initial values, and leaves out read-only fields', async () => {
    const {run, button} = await setup(defineWithInput())
    const {dialog, reason} = await openForm(button)
    expect(run).not.toHaveBeenCalled()
    expect(within(dialog).getByDisplayValue('web')).toBeInTheDocument()
    expect(within(dialog).getByDisplayValue('studio')).toHaveAttribute('readonly')

    await userEvent.type(reason, 'Legal')
    await submit(dialog)

    expect(run).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({input: {reason: 'Legal', channel: 'web'}}),
    )
    await waitFor(() => expect(screen.queryByTestId('webmcp-input')).not.toBeInTheDocument())
  })

  test('does not run with invalid input, and drops the message once the field changes', async () => {
    const {run, button} = await setup(defineWithInput())
    const {dialog, reason} = await openForm(button)
    await submit(dialog)

    expect(run).not.toHaveBeenCalled()
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Some fields need your attention',
    )

    await userEvent.type(reason, 'L')
    expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument()
  })

  test('keeps the form and what was typed when the call is refused', async () => {
    const {button} = await setup(defineWithInput(), {
      outcome: {status: 'blocked', code: 'LOCKED', message: 'The release is locked'},
    })
    const {dialog, reason} = await openForm(button)
    await userEvent.type(reason, 'Legal')
    await submit(dialog)

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('The release is locked')
    expect(within(dialog).getByDisplayValue('Legal')).toBeInTheDocument()
  })

  test('closes when something may have changed, so that it is not sent twice', async () => {
    const {button} = await setup(defineWithInput(), {
      outcome: {status: 'unknown', code: 'RUN_FAILED', message: 'Lost connection'},
    })
    const {dialog, reason} = await openForm(button)
    await userEvent.type(reason, 'Legal')
    await submit(dialog)

    await waitFor(() => expect(screen.queryByTestId('webmcp-input')).not.toBeInTheDocument())
    expect(screen.getAllByText('Lost connection').length).toBeGreaterThan(0)
  })

  test('closes on Escape, also in a pane that tracks divergences', async () => {
    const {run, button} = await setup(defineWithInput())
    await openForm(button)
    await userEvent.keyboard('{Escape}')

    await waitFor(() => expect(screen.queryByTestId('webmcp-input')).not.toBeInTheDocument())
    expect(run).not.toHaveBeenCalled()
  })

  test('keeps what was typed while the document reloads, but not for another version', async () => {
    const {button, changeProps} = await setup(defineWithInput())
    const {reason} = await openForm(button)
    await userEvent.type(reason, 'Legal')

    changeProps({ready: false})
    expect(screen.getByDisplayValue('Legal')).toBeInTheDocument()

    changeProps({scopeId: 'rSummer', version: published})
    expect(screen.queryByTestId('webmcp-input')).not.toBeInTheDocument()
  })

  test('does not run after Cancel', async () => {
    const {run, button} = await setup(defineWithInput())
    const {dialog} = await openForm(button)
    await userEvent.click(within(dialog).getByTestId('cancel-button'))

    expect(run).not.toHaveBeenCalled()
    expect(screen.queryByTestId('webmcp-input')).not.toBeInTheDocument()
  })
})
