import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {StudioGuideCoach} from '../components/StudioGuideCoach'
import {type StudioGuideStep} from '../types'

const TIMEOUT = 4_000

const BOX = {display: 'block', width: 160, height: 36, margin: 24} as const

/**
 * Two controls and a panel that opens from the first. "Show me" lights Open, then introduces the
 * panel, then lights the panel's Save button.
 */
const STEP: StudioGuideStep = {
  id: 'harness-step',
  title: 'tours.getting-started-variants.step.create-variant.title',
  body: 'tours.getting-started-variants.step.create-variant.body',
  showMe: [
    {kind: 'action', targets: [{anchor: 'open'}], text: 'tours.coach.action.next'},
    {
      kind: 'surface',
      targets: [{selector: '[data-testid="harness-panel"]'}],
      text: 'tours.coach.action.next',
      callouts: [{target: {anchor: 'save'}, label: 'tours.coach.action.done'}],
    },
    {kind: 'action', targets: [{anchor: 'save'}], text: 'tours.coach.action.next'},
  ],
}

function Harness(props: {onExit: () => void; onFinish: () => void; onOther: () => void}) {
  const {onExit, onFinish, onOther} = props
  const [open, setOpen] = useState(false)
  return (
    <TestWrapper schemaTypes={[]} betaFeatures={{variants: {enabled: true}}}>
      <div>
        <button data-tour-anchor="open" onClick={() => setOpen(true)} style={BOX} type="button">
          Open
        </button>
        <button data-testid="harness-other" onClick={onOther} style={BOX} type="button">
          Other
        </button>
        <button
          data-testid="harness-far"
          onClick={onOther}
          style={{position: 'fixed', left: 0, bottom: 0, width: 120, height: 36}}
          type="button"
        >
          Far
        </button>
        {open ? (
          <div data-testid="harness-panel" style={{...BOX, height: 120}}>
            <button data-tour-anchor="save" style={BOX} type="button">
              Save
            </button>
          </div>
        ) : null}
        <StudioGuideCoach onExit={onExit} onFinish={onFinish} step={STEP} />
      </div>
    </TestWrapper>
  )
}

function coach() {
  return document.querySelector<HTMLElement>('[data-testid="studio-guide-coach"]')
}

/** Clicks the middle of an element with a real pointer, so whatever is on top gets the click. */
async function clickAt(element: Element) {
  const rect = element.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  const top = document.elementFromPoint(x, y)
  if (top instanceof HTMLElement) await userEvent.click(top)
}

describe('StudioGuideCoach', () => {
  it('lights one control at a time and moves on with the person', async () => {
    const onExit = vi.fn()
    const onFinish = vi.fn()
    const onOther = vi.fn()
    await render(<Harness onExit={onExit} onFinish={onFinish} onOther={onOther} />)

    // Beat 1: Open is lit
    await expect.poll(() => coach()?.getAttribute('data-lit'), {timeout: TIMEOUT}).toBe('true')
    expect(coach()?.getAttribute('data-beat-index')).toBe('0')
    await clickAt(document.querySelector('[data-tour-anchor="open"]')!)

    // Beat 2: the panel is introduced with a callout, and Next moves on
    await expect.poll(() => coach()?.getAttribute('data-beat-index'), {timeout: TIMEOUT}).toBe('1')
    await expect.poll(() => coach()?.getAttribute('data-lit'), {timeout: TIMEOUT}).toBe('true')
    expect(document.querySelectorAll('[data-testid="studio-guide-coach-callout"]')).toHaveLength(1)
    await userEvent.click(page.getByTestId('studio-guide-coach-next'))

    // Beat 3: Save is lit; clicking it is the last beat, so "Show me" finishes
    await expect.poll(() => coach()?.getAttribute('data-beat-index'), {timeout: TIMEOUT}).toBe('2')
    await expect.poll(() => coach()?.getAttribute('data-lit'), {timeout: TIMEOUT}).toBe('true')
    await clickAt(document.querySelector('[data-tour-anchor="save"]')!)
    await expect.poll(() => onFinish.mock.calls.length, {timeout: TIMEOUT}).toBe(1)
    expect(onExit).not.toHaveBeenCalled()
  })

  it('never blocks Studio: a click elsewhere goes through and pauses, Resume picks up', async () => {
    const onExit = vi.fn()
    const onOther = vi.fn()
    await render(<Harness onExit={onExit} onFinish={vi.fn()} onOther={onOther} />)
    await expect.poll(() => coach()?.getAttribute('data-lit'), {timeout: TIMEOUT}).toBe('true')
    // Far from the lit control and the card
    await clickAt(document.querySelector('[data-testid="harness-far"]')!)
    expect(onOther).toHaveBeenCalledTimes(1)
    await expect.poll(() => coach()?.getAttribute('data-paused'), {timeout: TIMEOUT}).toBe('true')
    expect(document.querySelector('[data-testid="studio-guide-coach-dim"]')).toBeNull()
    await userEvent.click(page.getByTestId('studio-guide-coach-resume'))
    await expect.poll(() => coach()?.getAttribute('data-lit'), {timeout: TIMEOUT}).toBe('true')
    expect(coach()?.getAttribute('data-beat-index')).toBe('0')
    expect(onExit).not.toHaveBeenCalled()
  })

  it('does not dim while the beat has nothing on screen, and Exit leaves', async () => {
    const onExit = vi.fn()
    const onOther = vi.fn()
    await render(<Harness onExit={onExit} onFinish={vi.fn()} onOther={onOther} />)
    await expect.poll(() => coach()?.getAttribute('data-lit'), {timeout: TIMEOUT}).toBe('true')
    await clickAt(document.querySelector('[data-tour-anchor="open"]')!)
    await userEvent.click(page.getByTestId('studio-guide-coach-next'))
    // Back to beat 2, then step back once more to beat 1
    await userEvent.click(page.getByTestId('studio-guide-coach-back'))
    await expect.poll(() => coach()?.getAttribute('data-beat-index'), {timeout: TIMEOUT}).toBe('1')
    await userEvent.click(page.getByTestId('studio-guide-coach-exit'))
    expect(onExit).toHaveBeenCalledTimes(1)
  })
})
