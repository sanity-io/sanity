import {JsonIcon} from '@sanity/icons/Json'
import {renderHook, waitFor} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {INSPECT_INSPECTOR_NAME} from '../../../constants'
import {inspectInspector} from '../index'

describe('inspectInspector', () => {
  it('is named so the pane opens it for its `inspect` param', () => {
    expect(inspectInspector.name).toBe(INSPECT_INSPECTOR_NAME)
  })

  it('offers an "Inspect" menu item that keeps the Ctrl+Alt+I shortcut', async () => {
    const {useMenuItem} = inspectInspector

    if (typeof useMenuItem === 'undefined') {
      throw new TypeError('Expected `inspectInspector` to declare `useMenuItem`')
    }

    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
    const {result} = renderHook(
      () => useMenuItem({documentId: 'doc-123', documentType: 'author'}),
      {wrapper},
    )

    await waitFor(() => expect(result.current?.title).toBe('Inspect'))
    expect(result.current.hotkeys).toEqual(['Ctrl', 'Alt', 'I'])
    expect(result.current.icon).toBe(JsonIcon)
    expect(result.current.hidden).not.toBe(true)
    expect(result.current.showAsAction).not.toBe(true)
  })
})
