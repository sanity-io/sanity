import {configure} from '@chromatic-com/vitest'
import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {Button} from '../../../../../ui-components/button/Button'
import {DocumentStatusPulse} from './DocumentStatusPulse'

// The icon animates, and the test asserts its layout size
configure({disableAutoSnapshot: true})

function getIconLayout(testId: string) {
  const icon = page.getByTestId(testId).element().querySelector('svg')!
  const {width, height, margin} = getComputedStyle(icon)
  return {width, height, margin}
}

it('keeps the icon the size of a button icon from syncing to saved', async () => {
  const renderStatus = (status: 'syncing' | 'saved') => (
    <TestWrapper schemaTypes={[]}>
      <DocumentStatusPulse status={status} />
      <Button data-testid="button" icon={CheckmarkCircleIcon} mode="bleed" text="Saved" />
    </TestWrapper>
  )

  const {rerender} = await render(renderStatus('syncing'))
  const pulse = page.getByTestId('pane-footer-document-status-pulse')
  await expect.element(pulse).toHaveTextContent('Saving...')

  const buttonIcon = getIconLayout('button')
  expect(buttonIcon).toEqual({width: '21px', height: '21px', margin: '-6px'})
  expect(getIconLayout('pane-footer-document-status-pulse')).toEqual(buttonIcon)

  await rerender(renderStatus('saved'))
  await expect.element(pulse).toHaveTextContent('Saved')
  expect(getIconLayout('pane-footer-document-status-pulse')).toEqual(buttonIcon)
})
