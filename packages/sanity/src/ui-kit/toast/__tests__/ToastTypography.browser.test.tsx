import {useEffect} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {ToastProvider, useToast} from '..'
import {KitProvider} from '../../theme'

function Pushes() {
  const toast = useToast()
  useEffect(() => {
    toast.push({
      id: 'rich',
      title: 'Title',
      description: (
        <>
          Plain <strong data-testid="strong">strong</strong> text
        </>
      ),
      duration: 60_000,
    })
  }, [toast])
  return null
}

describe('the text of a toast', () => {
  it('sets a <strong> in the description in bold, as @sanity/ui does', async () => {
    // A page-wide reset that flattens `strong` (the studio's stylesheets have one in places)
    await render(
      <KitProvider scheme="light">
        <style>{'strong { font-weight: 500; }'}</style>
        <ToastProvider>
          <Pushes />
        </ToastProvider>
      </KitProvider>,
    )
    await expect.poll(() => document.querySelector('[data-testid="strong"]')).not.toBeNull()
    const strong = document.querySelector('[data-testid="strong"]')!
    const description = strong.parentElement!
    expect(getComputedStyle(strong).fontWeight).toBe('700')
    expect(getComputedStyle(description).fontWeight).toBe('400')
  })
})
