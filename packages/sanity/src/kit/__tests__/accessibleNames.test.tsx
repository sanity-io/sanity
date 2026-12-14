import {render, screen} from '@testing-library/react'
import {useEffect} from 'react'
import {beforeAll, describe, expect, it} from 'vitest'

import {Dialog, TextInput, ToastProvider, useToast} from '..'
import {createI18nWrapper} from './testI18n'

let wrapper: Awaited<ReturnType<typeof createI18nWrapper>>

beforeAll(async () => {
  wrapper = await createI18nWrapper()
})

describe('default accessible names', () => {
  it('names the close button of a Dialog from the studio strings', () => {
    render(
      <Dialog header="Title" id="dialog" onClose={() => {}}>
        Body
      </Dialog>,
      {wrapper},
    )
    expect(screen.getByRole('button', {hidden: true, name: 'Close dialog'})).toBeInTheDocument()
  })

  it('lets the caller name the close button', () => {
    render(
      <Dialog closeButtonLabel="Dismiss" header="Title" id="dialog" onClose={() => {}}>
        Body
      </Dialog>,
      {wrapper},
    )
    expect(screen.getByRole('button', {hidden: true, name: 'Dismiss'})).toBeInTheDocument()
    expect(screen.queryByRole('button', {hidden: true, name: 'Close dialog'})).toBeNull()
  })

  it('names the clear button of a TextInput from the studio strings', () => {
    render(<TextInput aria-label="Name" clearButton defaultValue="Ada" />, {wrapper})
    expect(screen.getByRole('button', {name: 'Clear'})).toBeInTheDocument()
  })

  it('lets the caller name the clear button', () => {
    render(
      <TextInput aria-label="Name" clearButton={{'aria-label': 'Reset name'}} defaultValue="Ada" />,
      {wrapper},
    )
    expect(screen.getByRole('button', {name: 'Reset name'})).toBeInTheDocument()
    expect(screen.queryByRole('button', {name: 'Clear'})).toBeNull()
  })

  it('names the close button of a closable toast from the studio strings', async () => {
    function PushOnMount() {
      const {push} = useToast()
      useEffect(() => {
        push({closable: true, status: 'info', title: 'Saved'})
      }, [push])
      return null
    }
    render(
      <ToastProvider>
        <PushOnMount />
      </ToastProvider>,
      {wrapper},
    )
    expect(
      await screen.findByRole('button', {hidden: true, name: 'Close notification'}),
    ).toBeInTheDocument()
  })
})
