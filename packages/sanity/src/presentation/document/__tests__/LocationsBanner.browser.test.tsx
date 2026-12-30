import {isObjectSchemaType} from '@sanity/types'
import {Subject} from 'rxjs'
import {expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {useSchema} from '../../../core/hooks/useSchema'
import {presentationUsEnglishLocaleBundle} from '../../i18n'
import {type DocumentLocationResolver, type DocumentLocationsState} from '../../types'
import {LocationsBanner} from '../LocationsBanner'

const SCHEMA_TYPES = [{name: 'page', type: 'document', fields: [{name: 'title', type: 'string'}]}]

function Banner({resolver}: {resolver: DocumentLocationResolver}) {
  const schemaType = useSchema().get('page')
  if (!isObjectSchemaType(schemaType)) return null

  return (
    <div data-testid="banner" style={{width: 480}}>
      <LocationsBanner
        documentId="page-id"
        options={{name: 'presentation', previewUrl: '/preview', title: 'Presentation'}}
        resolvers={resolver}
        schemaType={schemaType}
        showPresentationTitle={false}
        version={undefined}
      />
    </div>
  )
}

function measure(title: string) {
  const banner = page.getByTestId('banner').element().getBoundingClientRect()
  const text = page.getByText(title).element().getBoundingClientRect()
  return {height: banner.height, textX: text.x - banner.x, textY: text.y - banner.y}
}

async function measureTransition(state: DocumentLocationsState, title: string) {
  const state$ = new Subject<DocumentLocationsState>()
  const resolver = () => state$

  await render(
    <TestWrapper i18nBundles={[presentationUsEnglishLocaleBundle]} schemaTypes={SCHEMA_TYPES}>
      <Banner resolver={resolver} />
    </TestWrapper>,
  )

  await expect.element(page.getByText('Resolving locations...')).toBeVisible()
  const resolving = measure('Resolving locations...')

  state$.next(state)

  await expect.element(page.getByText(title)).toBeVisible()
  return {resolving, resolved: measure(title)}
}

test.each<{name: string; state: DocumentLocationsState; title: string}>([
  {
    name: 'locations',
    state: {
      locations: [
        {title: 'Home', href: '/'},
        {title: 'About', href: '/about'},
      ],
    },
    title: 'Used on 2 pages',
  },
  {name: 'no locations', state: {locations: []}, title: 'Not used on any pages'},
  {
    name: 'a message with a tone',
    state: {message: 'Not reachable', tone: 'caution'},
    title: 'Not reachable',
  },
])('keeps its height and title position when resolving to $name', async ({state, title}) => {
  const {resolving, resolved} = await measureTransition(state, title)

  expect(resolved).toEqual(resolving)
})

test('keeps its height when resolving to a message without an icon', async () => {
  const {resolving, resolved} = await measureTransition(
    {message: 'Used on all pages'},
    'Used on all pages',
  )

  expect(resolved.height).toBe(resolving.height)
  expect(resolved.textY).toBe(resolving.textY)
})
