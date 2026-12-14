import {defineField, defineType, type Path} from '@sanity/types'
import {act, renderHook} from '@testing-library/react'
import {type ComponentType, type PropsWithChildren} from 'react'
import {DiffViewContext} from 'sanity/_singletons'
import {describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {type DocumentFieldActionItem} from '../../../config/document/fieldActions/types'
import {createSchema} from '../../../schema/createSchema'
import {diffViewUsEnglishLocaleBundle} from '../../i18n'
import {type DiffViewContextValue} from '../../types/diffViewContext'
import {compareVersionsFieldAction} from '../compareVersionsFieldAction'

const authorType = createSchema({
  name: 'test',
  types: [
    defineType({
      name: 'author',
      type: 'document',
      fields: [defineField({name: 'title', type: 'string'})],
    }),
  ],
}).get('author')!

async function renderAction(diffView: DiffViewContextValue | null | undefined, path: Path = []) {
  const TestProvider = await createTestProvider({resources: [diffViewUsEnglishLocaleBundle]})
  const wrapper: ComponentType<PropsWithChildren> = ({children}) => (
    <TestProvider>
      <DiffViewContext value={diffView}>{children}</DiffViewContext>
    </TestProvider>
  )

  let result: {current: DocumentFieldActionItem} | undefined
  await act(async () => {
    result = renderHook(
      () =>
        compareVersionsFieldAction.useAction({
          documentId: 'doc-1',
          documentType: 'author',
          path,
          schemaType: authorType,
        }) as DocumentFieldActionItem,
      {wrapper},
    ).result
  })

  return result!.current
}

describe('compareVersionsFieldAction', () => {
  test('opens Compare versions from the document menu', async () => {
    const compareVersions = vi.fn()
    const item = await renderAction({navigateDiffView: vi.fn(), compareVersions})

    expect(item).toMatchObject({hidden: false, disabled: false, title: 'Compare versions'})
    item.onAction()
    expect(compareVersions).toHaveBeenCalledTimes(1)
  })

  test('is disabled with a reason when there is nothing to compare with', async () => {
    const item = await renderAction({navigateDiffView: vi.fn(), compareVersions: undefined})

    expect(item).toMatchObject({
      hidden: false,
      disabled: {reason: 'There are no other versions of this document to compare.'},
    })
  })

  test('is hidden on fields', async () => {
    const item = await renderAction({navigateDiffView: vi.fn(), compareVersions: vi.fn()}, [
      'title',
    ])

    expect(item.hidden).toBe(true)
  })

  test.each([
    ['without a diff view', undefined],
    ['when the diff view is disabled', null],
  ])('is hidden %s', async (_, diffView) => {
    const item = await renderAction(diffView)

    expect(item.hidden).toBe(true)
  })
})
