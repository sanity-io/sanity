import {useState} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {Card, Dialog, LayerProvider, Popover, TextInput, useLayer} from '../../../kit'
import {ElementWithChangeBar} from '../ElementWithChangeBar'

function LayerProbe() {
  const {zIndex} = useLayer()
  return <span data-testid="probe" data-z-index={zIndex} />
}

function changeBarButton(scope: ParentNode = document): HTMLElement {
  const buttons = scope.querySelectorAll<HTMLElement>('[data-testid="change-bar__button"]')
  const button = buttons[buttons.length - 1]
  if (!button) throw new Error('No change bar')
  return button
}

function centreOf(element: Element) {
  const rect = element.getBoundingClientRect()
  return {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2}
}

function ChangedField(props: {id: string}) {
  return (
    <ElementWithChangeBar isChanged>
      <TextInput id={props.id} readOnly value="Changed field" />
    </ElementWithChangeBar>
  )
}

describe('change bars stack with popovers and dialogs', () => {
  test('a popover opened over a change bar covers it', async () => {
    function Harness() {
      const [anchor, setAnchor] = useState<HTMLElement | null>(null)
      return (
        <TestWrapper schemaTypes={[]}>
          <div ref={setAnchor} style={{height: 60, width: 320}}>
            <ChangedField id="under-popover" />
          </div>
          {anchor && (
            <Popover
              content={<div data-testid="popover-content" style={{height: 80, width: 200}} />}
              open
              placement="top"
              portal
              referenceElement={anchor}
            />
          )}
        </TestWrapper>
      )
    }
    await render(<Harness />)
    const content = page.getByTestId('popover-content').element()
    const bar = changeBarButton()
    // A point of the popover that the change bar reaches too, once the popover is moved onto it
    const contentRect = content.getBoundingClientRect()
    const barRect = bar.getBoundingClientRect()
    const overlap = {
      x: Math.max(contentRect.left, barRect.left) + 1,
      y: Math.max(contentRect.top, barRect.top) + 1,
    }
    if (contentRect.bottom > barRect.top) {
      expect(document.elementFromPoint(overlap.x, overlap.y)).not.toBe(bar)
    }
    expect(document.elementFromPoint(centreOf(content).x, centreOf(content).y)).toBe(content)
  })

  test('a dialog opened over a change bar covers it, and a change bar inside the dialog is above the dialog', async () => {
    function Harness() {
      return (
        <TestWrapper schemaTypes={[]}>
          <ChangedField id="under-dialog" />
          <Dialog header="Dialog" id="dialog" onClose={() => {}} width={1}>
            <Card padding={4}>
              <ChangedField id="in-dialog" />
              <LayerProbe />
            </Card>
          </Dialog>
        </TestWrapper>
      )
    }
    await render(<Harness />)
    await expect.element(page.getByRole('dialog')).toBeVisible()
    const bars = document.querySelectorAll<HTMLElement>('[data-testid="change-bar__button"]')
    expect(bars).toHaveLength(2)
    const [pane, inDialog] = Array.from(bars)
    const dialog = page.getByRole('dialog').element()
    const paneAt = centreOf(pane)
    const hit = document.elementFromPoint(paneAt.x, paneAt.y)
    if (hit) expect(pane.contains(hit) && !dialog.contains(hit)).toBe(false)
    const inside = centreOf(inDialog)
    expect(document.elementFromPoint(inside.x, inside.y)).toBe(inDialog)
  })

  test('a change bar takes the z-index of its layer, one step above the layer it sits in as in v4', async () => {
    await render(
      <TestWrapper schemaTypes={[]}>
        <LayerProbe />
        <LayerProvider zOffset={5}>
          <LayerProbe />
          <ElementWithChangeBar isChanged>
            <TextInput readOnly value="Changed field" />
          </ElementWithChangeBar>
        </LayerProvider>
      </TestWrapper>,
    )
    const probes = Array.from(document.querySelectorAll<HTMLElement>('[data-testid="probe"]'))
    const [outer, inner] = probes.map((probe) => Number(probe.dataset.zIndex))
    expect(inner - outer).toBe(5)
    const bar = document.querySelector<HTMLElement>('[data-testid="change-bar"]')!
    expect(Number(getComputedStyle(bar).zIndex)).toBe(inner)
  })
})
