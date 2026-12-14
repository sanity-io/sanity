import {render, screen, waitFor} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../test/testUtils/TestProvider'
import {studioDefaultLocaleResources} from '../i18n/bundles/studio'
import {activeASAPRelease} from '../releases/__fixtures__/release.fixture'
import {type DocumentPresence} from '../store/presence/types'
import {DocumentPreviewPresence} from './DocumentPreviewPresence'

vi.mock('../releases/store/useActiveReleases', () => ({
  useActiveReleases: vi.fn(() => ({
    data: [activeASAPRelease],
    loading: false,
    dispatch: vi.fn(),
  })),
}))

vi.mock('../components/userAvatar/UserAvatar', () => ({
  UserAvatar: (props: {hideTitle?: boolean}) => (
    <span data-hide-title={String(Boolean(props.hideTitle))} data-testid="user-avatar" />
  ),
}))

const presence = (
  documentId: string,
  displayName = 'Nancy Du',
): Omit<DocumentPresence, 'path'> => ({
  user: {id: 'user-1', displayName},
  sessionId: 'session-1',
  lastActiveAt: '2026-01-01T00:00:00.000Z',
  documentId,
})

const renderPresence = async (
  documentId: string,
  {variants = false, tooltip}: {variants?: boolean; tooltip?: boolean} = {},
) => {
  // Only the always registered bundles: previews also render in studios without the releases
  // plugin, which is the only thing that registers the `releases` namespace (SAPP-4649)
  const wrapper = await createTestProvider({
    resources: [studioDefaultLocaleResources],
    ...(variants ? {config: {beta: {variants: {enabled: true}}}} : {}),
  })

  render(<DocumentPreviewPresence presence={[presence(documentId)]} tooltip={tooltip} />, {
    wrapper,
  })

  await waitFor(() => {
    expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
  })
}

// A tooltip's content stays mounted while it is closed and names its trigger, so the avatar stack
// is not the only element labelled with the text. The stack is the one that carries it as its own
// `aria-label`.
const getAvatarStack = (name: string | RegExp) => {
  const stack = screen
    .queryAllByLabelText(name)
    .find((element) => element.hasAttribute('aria-label'))
  if (!stack) throw new Error(`No avatar stack labelled ${String(name)}`)
  return stack
}

describe('DocumentPreviewPresence', () => {
  it('does not claim a published live-edit document is in an Untitled release', async () => {
    await renderPresence('thesis-1')

    expect(getAvatarStack('Nancy Du is editing this document right now')).toBeInTheDocument()
    expect(screen.queryByLabelText(/Untitled/)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/release right now/)).not.toBeInTheDocument()
  })

  it('does not claim a draft is in an Untitled release', async () => {
    await renderPresence('drafts.thesis-1')

    expect(getAvatarStack('Nancy Du is editing this document right now')).toBeInTheDocument()
  })

  it('names the release when presence is on a version document', async () => {
    await renderPresence('versions.rASAP.thesis-1')

    expect(
      getAvatarStack(
        'Nancy Du is editing this document in the "active asap Release" release right now',
      ),
    ).toBeInTheDocument()
  })

  it('falls back to Untitled only for a version whose release has no title', async () => {
    await renderPresence('versions.missing.thesis-1')

    expect(
      getAvatarStack('Nancy Du is editing this document in the "Untitled" release right now'),
    ).toBeInTheDocument()
  })

  it('leaves out the browser name tooltip on each avatar with Variants on, since the stack names everyone', async () => {
    await renderPresence('drafts.thesis-1', {variants: true})

    expect(screen.getByTestId('user-avatar')).toHaveAttribute('data-hide-title', 'true')
  })

  it('keeps the browser name tooltip on each avatar, as on main, with Variants off', async () => {
    await renderPresence('drafts.thesis-1')

    expect(screen.getByTestId('user-avatar')).toHaveAttribute('data-hide-title', 'false')
  })

  it('says who is editing in a tooltip on hover', async () => {
    await renderPresence('drafts.thesis-1')

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()

    await userEvent.hover(getAvatarStack('Nancy Du is editing this document right now'))

    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'Nancy Du is editing this document right now',
    )
  })

  it('opens no tooltip when the tooltip is off, as on a list row with the versions flyout', async () => {
    await renderPresence('drafts.thesis-1', {tooltip: false})

    await userEvent.hover(getAvatarStack('Nancy Du is editing this document right now'))
    // Longer than the tooltip's open delay
    await new Promise((resolve) => setTimeout(resolve, 700))

    expect(
      screen.queryByText('Nancy Du is editing this document right now'),
    ).not.toBeInTheDocument()
  })
})
