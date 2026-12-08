import {render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {
  type DocumentPaneSlotsArgs,
  DocumentPaneSlotsProvider,
  type ResolveDocumentPaneSlots,
  useDocumentPaneSlots,
} from '../DocumentPaneSlots'

function Probe(props: DocumentPaneSlotsArgs) {
  const slots = useDocumentPaneSlots(props)
  return <div data-testid="probe">{slots ? slots.banners : 'none'}</div>
}

describe('DocumentPaneSlots', () => {
  it('fills no slot without a provider', () => {
    render(<Probe documentId="book-1" documentType="book" />)
    expect(screen.getByTestId('probe').textContent).toBe('none')
  })

  it('asks the host for the slots of each pane, with its document', () => {
    const resolve = vi.fn<ResolveDocumentPaneSlots>((args) => ({
      banners: `banner for ${args.documentType} ${args.documentId}`,
    }))
    render(
      <DocumentPaneSlotsProvider value={resolve}>
        <Probe documentId="book-1" documentType="book" />
      </DocumentPaneSlotsProvider>,
    )
    expect(resolve).toHaveBeenCalledWith({documentId: 'book-1', documentType: 'book'})
    expect(screen.getByTestId('probe').textContent).toBe('banner for book book-1')
  })

  it('leaves a pane as it is when the host returns nothing for it', () => {
    render(
      <DocumentPaneSlotsProvider value={() => undefined}>
        <Probe documentId="book-1" documentType="book" />
      </DocumentPaneSlotsProvider>,
    )
    expect(screen.getByTestId('probe').textContent).toBe('none')
  })
})
