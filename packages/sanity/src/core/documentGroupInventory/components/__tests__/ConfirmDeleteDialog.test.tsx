import {PortalProvider} from '@sanity/ui'
import {render, screen} from '@testing-library/react'
import {BehaviorSubject} from 'rxjs'
import {describe, expect, it} from 'vitest'
import {type ActorRefFromLogic, createActor, fromObservable, setup} from 'xstate'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {deletionMachine, type ReferringDocuments} from '../../machines/deletionMachine'
import {selectionMachine} from '../../machines/selectionMachine'
import {type DocumentGroupInventoryComponents} from '../../types'
import {ConfirmDeleteDialog} from '../ConfirmDeleteDialog'

const components: DocumentGroupInventoryComponents = {
  DocTitle: () => <>Lamp</>,
  ReferencePreviewLink: ({value}) => <span>{value._id}</span>,
  VersionsPreviewList: () => null,
}

async function renderDialog(onlyWeakReferences: boolean | undefined) {
  const referringDocuments: ReferringDocuments = {
    isLoading: false,
    totalCount: 1,
    projectIds: [],
    datasetNames: [],
    hasUnknownDatasetNames: false,
    onlyWeakReferences,
    internalReferences: {totalCount: 1, references: [{_id: 'referrer', _type: 'unknown'}]},
    crossDatasetReferences: {totalCount: 0, references: []},
  }
  const machine = deletionMachine.provide({
    actors: {referringDocuments: fromObservable(() => new BehaviorSubject(referringDocuments))},
  })
  // The deletion machine reports to its parent, so it can't run on its own.
  const parent = createActor(
    setup({
      types: {} as {context: {deletionRef: ActorRefFromLogic<typeof deletionMachine>}},
    }).createMachine({
      context: ({spawn}) => ({deletionRef: spawn(machine, {input: undefined})}),
    }),
  ).start()
  const {deletionRef} = parent.getSnapshot().context
  deletionRef.send({type: 'selection.changed', selectedIds: new Set(['product-1'])})
  deletionRef.send({type: 'delete.request'})

  const wrapper = await createTestProvider()
  render(
    <PortalProvider __unstable_elements={{dialogs: document.body}}>
      <ConfirmDeleteDialog
        components={components}
        deletionRef={deletionRef}
        documentId="product-1"
        documentType="product"
        portalElementName="dialogs"
        selectionRef={createActor(selectionMachine, {input: undefined}).start()}
      />
    </PortalProvider>,
    {wrapper},
  )
  return screen.findByRole('dialog')
}

describe('ConfirmDeleteDialog', () => {
  it('says weak references will point at a missing document', async () => {
    const dialog = await renderDialog(true)

    expect(dialog).toHaveTextContent('will point at a missing document if you delete it')
    expect(dialog).not.toHaveTextContent('You may not be able to delete')
  })

  it.each([
    {name: 'a reference is strong', onlyWeakReferences: false},
    {name: 'the strength is unknown', onlyWeakReferences: undefined},
  ])('warns that the delete may fail when $name', async ({onlyWeakReferences}) => {
    expect(await renderDialog(onlyWeakReferences)).toHaveTextContent(
      'You may not be able to delete',
    )
  })
})
