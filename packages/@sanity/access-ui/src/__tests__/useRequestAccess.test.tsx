import {act, render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {Suspense} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {
  type RequestAccessLoad,
  type RequestAccessOptions,
  useRequestAccessForm,
  useRequestAccessLoad,
} from '../useRequestAccess'
import {createAccessRequest, createClientStub} from './testUtils'

type HarnessProps = Pick<RequestAccessOptions, 'client' | 'onRequestSubmitted'>

/** The load promise is read with `use()` in a child, so the two hooks sit in two components. */
function Harness(props: HarnessProps) {
  const {loadPromise} = useRequestAccessLoad({...props, resourceId: 'project-a'})
  return (
    <Suspense fallback={<span>loading</span>}>
      <Form {...props} loadPromise={loadPromise} />
    </Suspense>
  )
}

function Form(props: HarnessProps & {loadPromise: RequestAccessLoad['loadPromise']}) {
  const form = useRequestAccessForm({...props, resourceId: 'project-a'})
  return (
    <form onSubmit={form.handleSubmit}>
      <output data-testid="view">{form.state.view}</output>
      <h1>{form.state.title}</h1>
      <input
        aria-label="note"
        value={form.note}
        maxLength={form.maxNoteLength}
        onChange={(event) => form.setNote(event.currentTarget.value)}
      />
      <button type="submit">send</button>
    </form>
  )
}

// The mount sits in an awaited `act`, so the suspended content resumes once the requests settle.
async function renderHarness(props: HarnessProps) {
  await act(async () => {
    render(<Harness {...props} />)
  })
}

describe('useRequestAccessForm', () => {
  it('derives the form view when the server says eligible and there are no prior requests', async () => {
    await renderHarness({client: createClientStub()})

    expect(screen.getByTestId('view')).toHaveTextContent('form')
    expect(screen.getByRole('heading')).toHaveTextContent('Request access')
  })

  it('derives the pending view from the caller’s own request history', async () => {
    const client = createClientStub({list: () => Promise.resolve([createAccessRequest()])})
    await renderHarness({client})

    expect(screen.getByTestId('view')).toHaveTextContent('pending')
  })

  it('submits the trimmed note and reports it once the request was created', async () => {
    const onRequestSubmitted = vi.fn()
    const client = createClientStub({submit: () => Promise.resolve(createAccessRequest())})
    await renderHarness({client, onRequestSubmitted})

    await userEvent.type(screen.getByRole('textbox', {name: 'note'}), '  please  ')
    await act(async () => {
      await userEvent.click(screen.getByRole('button', {name: 'send'}))
    })

    expect(screen.getByTestId('view')).toHaveTextContent('sent')
    expect(onRequestSubmitted).toHaveBeenCalledExactlyOnceWith({note: 'please'})
  })
})
