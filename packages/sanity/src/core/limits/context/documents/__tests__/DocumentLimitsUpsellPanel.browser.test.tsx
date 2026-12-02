import {configure} from '@chromatic-com/vitest'
import noop from 'lodash-es/noop.js'
import {useState} from 'react'
import {type ObservablePromise} from 'react-rx'
import {DocumentLimitUpsellContext, type DocumentLimitUpsellContextValue} from 'sanity/_singletons'
import {describe, expect, test, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, server, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {
  recordViewTransitions,
  waitForCssTransitions,
} from '../../../../../../test/browser/viewTransitions'
import {type UpsellData, type UpsellDataResult} from '../../../../studio/upsell/types'
import {DocumentLimitsUpsellPanel} from '../DocumentLimitsUpsellPanel'

const SCHEMA_TYPES: [] = []

const upsellData: UpsellData = {
  _createdAt: '2024-01-01',
  _id: 'journey-document-limit',
  _rev: '1',
  _type: 'journey',
  _updatedAt: '2024-01-01',
  id: 'journey-document-limit',
  image: null,
  descriptionText: [
    {
      _type: 'block',
      _key: 'a',
      style: 'normal',
      markDefs: [],
      children: [
        {_type: 'span', _key: 'a1', text: 'You have reached the document limit', marks: []},
      ],
    },
  ],
  ctaButton: {text: 'Upgrade plan', url: 'https://www.sanity.io/manage'},
  secondaryButton: {text: 'Learn more', url: 'https://www.sanity.io/docs'},
}

const CONTENT: UpsellDataResult = {upsellData, hasError: false}

/** The content request as the provider hands it out, answered when the test resolves it */
function pendingContent() {
  let answer: (result: UpsellDataResult) => void = noop
  const promise = Object.assign(
    new Promise<UpsellDataResult>((resolve) => {
      answer = resolve
    }),
    {status: 'pending' as const},
  )
  const resolve = (result: UpsellDataResult) => {
    // react-rx settles the promise it hands out in place, which is what `use()` reads
    void Object.assign(promise, {status: 'fulfilled', value: result})
    answer(result)
  }
  return {promise, resolve}
}

function contextValue(upsellDataPromise: ObservablePromise<UpsellDataResult>) {
  return {
    upsellDialogOpen: false,
    handleOpenDialog: noop,
    handleClose: noop,
    upsellDataPromise,
    requestUpsellData: noop,
    telemetryLogs: {
      dialogSecondaryClicked: noop,
      dialogPrimaryClicked: noop,
      panelPrimaryClicked: noop,
      panelSecondaryClicked: noop,
    },
  } satisfies DocumentLimitUpsellContextValue
}

/** A tool that fails on the document limit once its button is clicked, with another button above */
function UpsellPanelHarness(props: {
  onToolClick: () => void
  upsellDataPromise: ObservablePromise<UpsellDataResult>
}) {
  const [failed, setFailed] = useState(false)
  return (
    <TestWrapper schemaTypes={SCHEMA_TYPES}>
      <DocumentLimitUpsellContext.Provider value={contextValue(props.upsellDataPromise)}>
        <button onClick={props.onToolClick} type="button">
          Tool action
        </button>
        <div style={{height: 480}}>
          {failed ? (
            <DocumentLimitsUpsellPanel error={new Error('Document limit')} onReset={noop} />
          ) : (
            <button onClick={() => setFailed(true)} type="button">
              Create document
            </button>
          )}
        </div>
      </DocumentLimitUpsellContext.Provider>
    </TestWrapper>
  )
}

const PANEL_FADE = {
  element: 'Flex',
  duration: 200,
  easing: 'ease-out',
  keyframes: {opacity: ['0', '1'], scale: ['0.95', '1']},
}

describe('DocumentLimitsUpsellPanel fade', () => {
  configure({disableAutoSnapshot: true})

  test('fades the panel in over the loading block, with the rest of the page clickable', async () => {
    const content = pendingContent()
    const onToolClick = vi.fn()
    await render(
      <UpsellPanelHarness onToolClick={onToolClick} upsellDataPromise={content.promise} />,
    )
    await expect.element(page.getByRole('button', {name: 'Create document'})).toBeVisible()
    await waitForCssTransitions()

    await userEvent.click(page.getByRole('button', {name: 'Create document'}))
    await expect.element(page.getByText('Loading documents limit')).toBeInTheDocument()
    // The loading block's spinner always spins, and Chromium 159 crashes a page that starts a view
    // transition inside an iframe, where this suite runs, while a CSS animation runs: hold the
    // block still while the content arrives. The next test runs the block as it is.
    for (const animation of document.getAnimations()) animation.pause()

    const {records, release} = recordViewTransitions({hold: true})
    content.resolve(CONTENT)
    await expect.poll(() => records.length).toBe(1)
    expect(records[0]).toEqual({types: ['sanity-fade-in'], rootName: 'none', enters: [PANEL_FADE]})

    // The fade is held midway
    await userEvent.click(page.getByRole('button', {name: 'Tool action'}))
    expect(onToolClick).toHaveBeenCalledTimes(1)

    release()
    await expect.element(page.getByText('You have reached the document limit')).toBeVisible()
  })

  // The case that crashes Chromium 159 inside an iframe, so only the other browsers run it
  test.skipIf(server.browser === 'chromium')(
    'fades the panel in over the loading block while its spinner spins',
    async () => {
      const {records} = recordViewTransitions()
      await render(
        <UpsellPanelHarness
          onToolClick={noop}
          upsellDataPromise={Object.assign(Promise.resolve(CONTENT), {
            status: 'fulfilled' as const,
            value: CONTENT,
          })}
        />,
      )
      await expect.element(page.getByRole('button', {name: 'Create document'})).toBeVisible()
      await waitForCssTransitions()

      await userEvent.click(page.getByRole('button', {name: 'Create document'}))

      await expect.element(page.getByText('You have reached the document limit')).toBeVisible()
      await expect
        .poll(() => records)
        .toEqual([{types: ['sanity-fade-in'], rootName: 'none', enters: [PANEL_FADE]}])
    },
  )
})
