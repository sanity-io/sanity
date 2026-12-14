import {UploadIcon} from '@sanity/icons/Upload'
import {defineType} from '@sanity/types'
import {describe, expect, test, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {Button} from '../../../../../../ui-components/button/Button'
import {createSchema} from '../../../../../schema/createSchema'
import {FileInputButton} from '../FileInputButton/FileInputButton'
import {UploadPlaceholder} from '../UploadPlaceholder'

const SCHEMA = createSchema({
  name: 'test',
  types: [defineType({name: 'attachment', type: 'file', options: {disableNew: true}})],
})

describe('upload placeholder', () => {
  test('aligns the browse button to the end when uploads are disabled', async () => {
    const schemaType = SCHEMA.get('attachment')
    if (!schemaType) throw new Error('The attachment type is missing')
    void render(
      <TestWrapper schemaTypes={[]}>
        <UploadPlaceholder
          assetSources={[]}
          browse={<Button data-testid="browse" mode="bleed" text="Browse" />}
          schemaType={schemaType}
          type="file"
        />
      </TestWrapper>,
    )

    const browse = page.getByTestId('browse')
    await expect.element(browse).toBeVisible()

    const flex = browse.element().closest('[data-ui="Flex"]')
    expect(flex).not.toBeNull()
    // Chromium serializes `flex-end` as `flow-end`
    expect(['flex-end', 'flow-end']).toContain(getComputedStyle(flex!).justifyContent)
    expect(page.getByTestId('file-button-input').elements()).toHaveLength(0)
  })
})

describe('file input button', () => {
  function Harness(props: {onSelect: (files: File[]) => void; disabled?: boolean}) {
    return (
      <TestWrapper schemaTypes={[]}>
        <FileInputButton
          data-testid="upload-button"
          disabled={props.disabled}
          icon={UploadIcon}
          mode="bleed"
          onSelect={props.onSelect}
          text="Upload"
        />
      </TestWrapper>
    )
  }

  test('covers the button with its input, so a press selects files', async () => {
    const onSelect = vi.fn()
    void render(<Harness onSelect={onSelect} />)

    const button = page.getByTestId('upload-button')
    await expect.element(button).toBeVisible()
    expect(button.element().tagName).toBe('LABEL')

    const input = page.getByTestId('file-button-input')
    const buttonRect = button.element().getBoundingClientRect()
    const inputRect = input.element().getBoundingClientRect()
    expect(inputRect.width).toBe(buttonRect.width)
    expect(inputRect.height).toBe(buttonRect.height)
    expect(getComputedStyle(input.element()).opacity).toBe('0')

    await userEvent.upload(input, new File(['hello'], 'hello.txt', {type: 'text/plain'}))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect.mock.calls[0][0][0].name).toBe('hello.txt')
  })

  test('shows the focus ring on the button while its input has focus', async () => {
    void render(<Harness onSelect={vi.fn()} />)

    const button = page.getByTestId('upload-button')
    await expect.element(button).toBeVisible()
    expect(getComputedStyle(button.element()).boxShadow).not.toContain('3px')

    await userEvent.tab()
    expect(document.activeElement).toBe(page.getByTestId('file-button-input').element())
    expect(getComputedStyle(button.element()).boxShadow).toContain('3px')
  })

  test('is disabled with its input', async () => {
    void render(<Harness onSelect={vi.fn()} disabled />)

    const button = page.getByTestId('upload-button')
    await expect.element(button).toBeVisible()
    expect(button.element()).toHaveAttribute('data-disabled')
    expect(page.getByTestId('file-button-input').element()).toBeDisabled()
  })
})
