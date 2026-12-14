import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {structureUsEnglishLocaleBundle} from '../../../i18n'
import {PaneHeaderActionButton} from '../PaneHeaderActionButton'
import {type _PaneMenuItem} from '../types'

describe('PaneHeaderActionButton', () => {
  it('renders an intent action as a link', async () => {
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
    const node: _PaneMenuItem = {
      type: 'item',
      key: 'edit-author',
      icon: undefined,
      title: 'Edit author',
      intent: {type: 'edit', params: {id: 'author-1', type: 'author'}},
      onAction: () => undefined,
      renderAsButton: true,
    }

    render(<PaneHeaderActionButton node={node} />, {wrapper})

    const link = screen.getByRole('link', {name: 'Edit author'})
    expect(link).toHaveAttribute('href', expect.stringContaining('/intent/edit/'))
    expect(link).not.toHaveAttribute('forwardedas')
  })

  it('renders a disabled intent action as a disabled button without a URL', async () => {
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
    const node: _PaneMenuItem = {
      type: 'item',
      key: 'edit-author',
      icon: undefined,
      title: 'Edit author',
      intent: {type: 'edit', params: {id: 'author-1', type: 'author'}},
      onAction: () => undefined,
      renderAsButton: true,
      disabled: true,
    }

    render(<PaneHeaderActionButton node={node} />, {wrapper})

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'This is disabled'})).toBeDisabled()
  })
})
