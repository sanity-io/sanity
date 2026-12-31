import {defineArrayMember, defineField, defineType, type SanityDocument} from '@sanity/types'
import {describe, expect, it} from 'vitest'
import {page} from 'vitest/browser'

import {TestForm} from '../../../../../../test/browser/TestForm'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {type BlockProps} from '../../../types/blockProps'

function InlineFieldsBlock(props: BlockProps) {
  return props.children
}

const SCHEMA_TYPES = [
  defineType({
    type: 'document',
    name: 'test',
    title: 'Test',
    fields: [
      defineField({
        type: 'array',
        name: 'body',
        of: [
          defineArrayMember({type: 'block'}),
          defineArrayMember({
            type: 'object',
            name: 'linkCard',
            components: {block: InlineFieldsBlock},
            fields: [defineField({type: 'string', name: 'url', title: 'URL'})],
          }),
        ],
      }),
    ],
  }),
]

const {render} = await import('vitest-browser-react')

const document: SanityDocument = {
  _id: '123',
  _type: 'test',
  _createdAt: new Date().toISOString(),
  _updatedAt: new Date().toISOString(),
  _rev: '123',
  body: [{_type: 'linkCard', _key: 'card', url: 'https://example.com'}],
}

function renderForm() {
  void render(
    <TestWrapper schemaTypes={SCHEMA_TYPES}>
      <TestForm document={document} />
    </TestWrapper>,
  )
}

async function getUrlInputAndBorder() {
  const $urlInput = page.getByRole('textbox', {name: 'URL'})
  await expect.element($urlInput).toHaveValue('https://example.com')

  const urlInput = $urlInput.element() as HTMLInputElement
  const border = urlInput.parentElement?.querySelector(':scope > [data-border]')
  expect(border).toBeInstanceOf(HTMLElement)

  return {urlInput, border: border as HTMLElement}
}

function getEditorBorder() {
  const editorBorder = window.document.querySelector(
    '[data-testid="field-body"] [data-sanity-portable-text-border]',
  )
  expect(editorBorder).toBeInstanceOf(HTMLElement)

  return editorBorder as HTMLElement
}

describe('Portable Text Input - block object fields rendered inline', () => {
  it('keeps the border of a nested text input beneath the text it contains', async () => {
    renderForm()
    const {urlInput, border} = await getUrlInputAndBorder()

    const inputZIndex = Number(getComputedStyle(urlInput).zIndex)
    const borderZIndex = Number(getComputedStyle(border).zIndex)
    expect(borderZIndex).toBeLessThan(inputZIndex)
  })

  it('keeps the editor border layered over the editor', async () => {
    renderForm()
    await getUrlInputAndBorder()

    const editorBorderStyle = getComputedStyle(getEditorBorder())
    expect(editorBorderStyle.position).toBe('absolute')
    expect(editorBorderStyle.zIndex).toBe('2')
  })
})
