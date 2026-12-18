import {defineType, type ObjectSchemaType} from '@sanity/types'
import {render, screen} from '@testing-library/react'
import {type ReactNode} from 'react'
import {DocumentPaneContext, PaneRouterContext} from 'sanity/_singletons'
import {describe, expect, it} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {createSchema} from '../../../../../../core/schema/createSchema'
import {type PaneRouterContextValue} from '../../../../../components/paneRouter/types'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {type DocumentPaneContextValue} from '../../../DocumentPaneContext'
import {documentBannerRegistry} from '../documentBannerRegistry'
import {resolveDocumentBanner} from '../resolveDocumentBanner'
import {BANNER_DOCUMENT_ID, bannerConditionStates, noBannerState} from './documentBannerFixtures'

const schemaType = createSchema({
  name: 'test',
  types: [
    defineType({name: 'article', type: 'document', fields: [{name: 'title', type: 'string'}]}),
  ],
}).get('article') as ObjectSchemaType

function noop() {}

function BackLink({children}: {children?: ReactNode}) {
  return <a href="#back">{children}</a>
}

const paneRouter: PaneRouterContextValue = {
  index: 1,
  groupIndex: 1,
  siblingIndex: 0,
  payload: undefined,
  params: {},
  hasGroupSiblings: false,
  groupLength: 1,
  routerPanesState: [],
  BackLink,
  ChildLink: () => null,
  ReferenceChildLink: () => null,
  handleEditReference: noop,
  ParameterizedLink: () => null,
  replaceCurrent: noop,
  closeCurrentAndAfter: noop,
  closeCurrent: noop,
  duplicateCurrent: noop,
  setView: noop,
  setParams: noop,
  setPayload: noop,
  navigateIntent: noop,
  createPathWithParams: () => '',
}

const documentPane = {
  documentId: BANNER_DOCUMENT_ID,
  documentType: schemaType.name,
  schemaType,
  ready: true,
  value: {_id: BANNER_DOCUMENT_ID, _type: schemaType.name, _createdAt: '2025-01-02T12:00:00Z'},
  displayed: {_id: BANNER_DOCUMENT_ID, _type: schemaType.name},
  targetDocumentState: {status: 'resolving'},
} as DocumentPaneContextValue

/**
 * A banner never decides whether it is shown, so the one the pane resolves to always renders: no
 * banner component returns nothing for the state that selects it.
 */
describe('documentBannerRegistry', () => {
  it.each(documentBannerRegistry.map((banner) => banner.id))(
    '%s renders when the pane resolves to it',
    async (id) => {
      const state = noBannerState(schemaType, bannerConditionStates[id])
      const banner = resolveDocumentBanner(state, documentBannerRegistry)
      const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

      render(
        <PaneRouterContext value={paneRouter}>
          <DocumentPaneContext value={documentPane}>
            <div data-testid="banner-slot">{banner?.render(state)}</div>
          </DocumentPaneContext>
        </PaneRouterContext>,
        {wrapper},
      )

      expect(banner?.id).toBe(id)
      expect(screen.getByTestId('banner-slot').textContent).not.toBe('')
    },
  )
})
