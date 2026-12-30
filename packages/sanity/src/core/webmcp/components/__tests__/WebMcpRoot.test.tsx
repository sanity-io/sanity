import {defineField} from '@sanity/types'
import {act, render, screen, waitFor, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {stubDocumentVisibility} from '../../../../../test/testUtils/documentVisibility'
import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {studioDefaultLocaleResources} from '../../../i18n/bundles/studio'
import {defineCapability} from '../../defineCapability'
import {webmcpUsEnglishLocaleBundle} from '../../i18n'
import {type Capability, type RunCapabilitySurface, type WebMcpRuntime} from '../../types'
import {WebMcpRoot} from '../WebMcpRoot'

const createCapability = (run = vi.fn(() => 'done')) =>
  defineCapability({
    name: 'announce',
    title: 'Send announcement',
    description: 'Sends an announcement.',
    target: 'studio',
    input: [
      defineField({name: 'message', type: 'text'}),
      defineField({name: 'day', type: 'date'}),
      defineField({name: 'sendAt', type: 'datetime'}),
      defineField({name: 'isUrgent', type: 'boolean'}),
    ],
    run,
  })

const setup = async (capability: Capability = createCapability()) => {
  const TestProvider = await createTestProvider({
    config: {capabilities: [capability]},
    resources: [studioDefaultLocaleResources, webmcpUsEnglishLocaleBundle],
  })
  const onRuntimeChange = vi.fn<(runtime: WebMcpRuntime | null) => void>()
  const {unmount} = render(
    <TestProvider>
      <input aria-label="Editor" />
      <WebMcpRoot onRuntimeChange={onRuntimeChange} />
    </TestProvider>,
  )
  await waitFor(() => expect(onRuntimeChange).toHaveBeenCalled())
  const runtime = onRuntimeChange.mock.lastCall![0]!

  return {
    capability,
    unmount,
    call: (input: Record<string, unknown> = {}, surface: RunCapabilitySurface = 'agent') =>
      runtime.runCapability({
        capability,
        surface,
        input,
        signal: new AbortController().signal,
      }),
  }
}

const findDialog = () => screen.findByTestId('webmcp-confirmation')

beforeEach(() => {
  vi.stubEnv('TZ', 'Europe/Oslo')
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('WebMcpRoot', () => {
  test('asks with the input as plain text, and dates with their time zone', async () => {
    const {call} = await setup()
    void call({
      message: 'Read <b>https://example.com</b>',
      day: '2027-01-05',
      sendAt: '2027-01-05T09:00:00Z',
      isUrgent: true,
    })

    const dialog = await findDialog()
    expect(dialog).toHaveTextContent('Send announcement')
    expect(dialog).toHaveTextContent('A browser agent wants to run this')
    expect(within(dialog).getByText('Read <b>https://example.com</b>')).toBeInTheDocument()
    expect(within(dialog).queryByRole('link')).not.toBeInTheDocument()
    expect(within(dialog).getByText('Tue, January 5, 2027')).toBeInTheDocument()
    expect(within(dialog).getByText('Tue, January 5, 2027 at 10:00 AM GMT+1')).toBeInTheDocument()
    expect(within(dialog).getByText('Yes')).toBeInTheDocument()
  })

  test('runs after a click on Confirm, and tells the user once', async () => {
    const {call, capability} = await setup()
    const outcome = call()
    await userEvent.click(within(await findDialog()).getByTestId('confirm-button'))

    expect(await outcome).toEqual({status: 'completed', result: 'done'})
    expect(capability.run).toHaveBeenCalledOnce()
    expect(screen.queryByTestId('webmcp-confirmation')).not.toBeInTheDocument()
    expect(await screen.findAllByText('An agent ran “Send announcement”')).toHaveLength(1)
  })

  test('does not run after Cancel', async () => {
    const {call, capability} = await setup()
    const outcome = call({}, 'component')
    const dialog = await findDialog()
    expect(dialog).not.toHaveTextContent('A browser agent')
    await userEvent.click(within(dialog).getByTestId('cancel-button'))

    expect(await outcome).toMatchObject({status: 'blocked', code: 'USER_DECLINED'})
    expect(capability.run).not.toHaveBeenCalled()
  })

  test('does not take an answer from someone who is typing, and gives the focus back', async () => {
    const {call, capability} = await setup()
    const editor = screen.getByLabelText('Editor')
    await userEvent.click(editor)
    const outcome = call()
    const dialog = await findDialog()
    await userEvent.keyboard('a {Enter}')

    expect(dialog).toBeInTheDocument()
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
    expect(document.activeElement?.tagName).not.toBe('BUTTON')
    expect(capability.run).not.toHaveBeenCalled()

    await userEvent.keyboard('{Escape}')
    expect(await outcome).toMatchObject({code: 'USER_DECLINED'})
    expect(editor).toHaveFocus()
  })

  test('ignores the second click of a double click', async () => {
    const {call} = await setup()
    void call()
    const button = within(await findDialog()).getByTestId('confirm-button')

    act(() => {
      button.dispatchEvent(new MouseEvent('click', {bubbles: true, detail: 2}))
    })
    expect(screen.getByTestId('webmcp-confirmation')).toBeInTheDocument()
  })

  test('tells a hidden page, where nobody was asked, from a user who did not answer', async () => {
    const visibility = stubDocumentVisibility('hidden')
    const {call} = await setup()
    vi.useFakeTimers({shouldAdvanceTime: true})
    const unavailable = call()
    await findDialog()
    await act(() => vi.advanceTimersByTimeAsync(45_000))
    expect(await unavailable).toMatchObject({code: 'CONFIRMATION_UNAVAILABLE'})

    const timedOut = call()
    await findDialog()
    act(() => visibility.set('visible'))
    await act(() => vi.advanceTimersByTimeAsync(45_000))
    expect(await timedOut).toMatchObject({code: 'CONFIRMATION_TIMED_OUT'})
  })

  test('closes the dialog and runs nothing when the workspace goes away', async () => {
    const {call, capability, unmount} = await setup()
    const outcome = call()
    await findDialog()
    unmount()

    expect(await outcome).toMatchObject({status: 'blocked', code: 'ABORTED'})
    expect(capability.run).not.toHaveBeenCalled()
  })
})
