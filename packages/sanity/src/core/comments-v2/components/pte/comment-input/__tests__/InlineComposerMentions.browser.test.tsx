import {type CurrentUser, type PortableTextBlock} from '@sanity/types'
import noop from 'lodash-es/noop.js'
import {useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {testHelpers} from '../../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {BoundaryElementProvider} from '../../../../../astryx'
import {type UserListWithPermissionsHookValue} from '../../../../../hooks/useUserListWithPermissions'
import {InlineCommentInputPopover} from '../../../../plugin/input/components/InlineCommentInputPopover'

const currentUser: CurrentUser = {
  email: '',
  id: '',
  name: '',
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  role: '',
  roles: [],
  profileImage: '',
  provider: '',
}

const SCHEMA_TYPES: [] = []

const MENTION_DATA: UserListWithPermissionsHookValue = {
  data: [
    {
      id: 'l33t',
      displayName: 'Test Person',
      email: 'test@test.com',
      granted: true,
    },
  ],
  loading: false,
  error: null,
}

const TWO_MENTIONS: UserListWithPermissionsHookValue = {
  ...MENTION_DATA,
  data: [
    ...MENTION_DATA.data!,
    {id: 'other', displayName: 'Other Person', email: 'other@test.com', granted: true},
  ],
}

/**
 * Stands in for a `oneLine` Portable Text field: the commented text sits in a
 * field root that is a single line tall, and that root is the boundary element
 * the composer inherits.
 */
function InlineComposerHarness({
  mentionOptions = MENTION_DATA,
}: {
  mentionOptions?: UserListWithPermissionsHookValue
}) {
  const [value, setValue] = useState<PortableTextBlock[] | null>(null)
  const [fieldElement, setFieldElement] = useState<HTMLDivElement | null>(null)
  const [referenceElement, setReferenceElement] = useState<HTMLSpanElement | null>(null)
  const [closed, setClosed] = useState(false)

  return (
    <TestWrapper schemaTypes={SCHEMA_TYPES}>
      <div data-testid="outside-area" style={{padding: 40}}>
        Outside
      </div>
      <div ref={setFieldElement} style={{height: 24, overflow: 'hidden'}}>
        <span ref={setReferenceElement}>Commented text</span>
      </div>
      <BoundaryElementProvider element={fieldElement}>
        {referenceElement && !closed ? (
          <InlineCommentInputPopover
            currentUser={currentUser}
            mentionOptions={mentionOptions}
            onChange={setValue}
            onClickOutside={() => setClosed(true)}
            onDiscardConfirm={noop}
            onSubmit={noop}
            referenceElement={referenceElement}
            value={value}
          />
        ) : null}
      </BoundaryElementProvider>
    </TestWrapper>
  )
}

describe('Inline comment composer', () => {
  it('keeps the mentions menu sized when the field boundary is one line tall (SAPP-4093)', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<InlineComposerHarness />)

    const $editable = page.getByTestId('comment-input-editable')
    await expect.element($editable).toBeVisible()
    await userEvent.keyboard('@')

    const $mentionsMenu = page.getByTestId('comments-mentions-menu')
    await expect.element($mentionsMenu).toBeVisible()

    // The menu opened at a usable size and collapsed shortly after, once the
    // floating position had been measured against the field boundary.
    await new Promise((resolve) => setTimeout(resolve, 400))
    await expect.element($mentionsMenu).toBeVisible()

    const rect = $mentionsMenu.element().getBoundingClientRect()
    expect(rect.width).toBeGreaterThan(0)
    expect(rect.height).toBeGreaterThan(0)
    await settleChromaticEndState()
  })

  it('paints the row the keyboard has moved to, with the pointer elsewhere', async () => {
    void render(<InlineComposerHarness mentionOptions={TWO_MENTIONS} />)

    await expect.element(page.getByTestId('comment-input-editable')).toBeVisible()
    await userEvent.keyboard('@')
    await userEvent.hover(page.getByTestId('outside-area'))

    const $mentionsMenu = page.getByTestId('comments-mentions-menu')
    await expect.element($mentionsMenu).toBeVisible()
    const rows = () => Array.from($mentionsMenu.element().querySelectorAll('button'))
    await expect.poll(() => rows().length).toBe(2)
    const background = (row: HTMLElement) => getComputedStyle(row).backgroundColor
    const isTransparent = (color: string) => color === 'rgba(0, 0, 0, 0)' || color === 'transparent'

    await expect.poll(() => rows()[0].hasAttribute('data-hovered')).toBe(true)
    await expect.poll(() => isTransparent(background(rows()[0]))).toBe(false)
    const highlighted = background(rows()[0])
    expect(background(rows()[1])).not.toBe(highlighted)

    await userEvent.keyboard('{ArrowDown}')

    await expect.poll(() => rows()[1].hasAttribute('data-hovered')).toBe(true)
    await expect.poll(() => background(rows()[1])).toBe(highlighted)
    expect(background(rows()[0])).not.toBe(highlighted)
  })

  it('does not treat picking a mention as a click outside the composer', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<InlineComposerHarness />)

    const $editable = page.getByTestId('comment-input-editable')
    await expect.element($editable).toBeVisible()
    await userEvent.keyboard('@')

    const $mentionsMenu = page.getByTestId('comments-mentions-menu')
    await expect.element($mentionsMenu).toBeVisible()
    await userEvent.click($mentionsMenu.getByRole('button'))

    await expect.element(page.getByTestId('comment-mentions-loading-skeleton')).toBeVisible()
    await expect.element(page.getByText('Discard comment?')).not.toBeInTheDocument()
    await expect.element($editable).toBeVisible()
    await settleChromaticEndState()
  })

  it('asks to discard when clicking outside the composer with a draft value', async () => {
    const {insertPortableText, settleChromaticEndState} = testHelpers()
    void render(<InlineComposerHarness />)

    const $editable = page.getByTestId('comment-input-editable')
    await expect.element($editable).toBeVisible()
    await insertPortableText('hello', $editable)
    await expect.element($editable).toMatchTextContent('hello')
    // The draft value has reached the composer once submitting is possible.
    await expect.element(page.getByTestId('comment-input-send-button')).toBeEnabled()

    await userEvent.click(page.getByTestId('outside-area'))
    await expect.element(page.getByText('Discard comment?')).toBeVisible()
    await settleChromaticEndState()
  })
})
