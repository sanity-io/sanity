import {createDataAttribute} from '@sanity/visual-editing/create-data-attribute'
import {Link} from 'react-router-dom'

import {EmptyBlock, ErrorBlock, LoadingBlock, queryErrorMessage} from './components'
import {useDemoState} from './demoState'
import {useCoffeeQuery} from './loader'
import {type LoyaltyPage as LoyaltyPageData, LOYALTY_PAGE_ID, LOYALTY_PAGE_QUERY} from './queries'
import {useUiStrings} from './uiStrings'

// Gated by the "Loyalty page" feature flag: the base document holds a
// "coming soon" placeholder, the flag-scoped variant holds the real perks
// copy — a flag gating an entire page's content, not just a section.
export function LoyaltyPage() {
  const {lang} = useDemoState()
  const t = useUiStrings()
  const {data, loading, error} = useCoffeeQuery<LoyaltyPageData | null>(LOYALTY_PAGE_QUERY, {
    id: LOYALTY_PAGE_ID,
    lang,
  })

  const attr = data ? createDataAttribute({id: data._id, type: 'demoCoffeeLoyaltyPage'}) : null

  return (
    <main className="loyalty-page">
      <p className="back-link">
        <Link to="/">{t.backToAllCoffees}</Link>
      </p>

      {loading && <LoadingBlock />}
      {error ? <ErrorBlock message={queryErrorMessage(error)} /> : null}
      {!loading && !error && !data && <EmptyBlock message={t.noLoyaltyPage} />}

      {!loading && !error && data && attr ? (
        <article>
          <h1 data-sanity={attr.scope('heading').toString()}>{data.heading || data.title}</h1>
          {data.body && <p data-sanity={attr.scope('body').toString()}>{data.body}</p>}
          {data.ctaLabel && (
            <span className="button" data-sanity={attr.scope('ctaLabel').toString()}>
              {data.ctaLabel}
            </span>
          )}
        </article>
      ) : null}
    </main>
  )
}
