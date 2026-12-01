import {EmptyBlock, ErrorBlock, LoadingBlock, queryErrorMessage} from './components'
import {useDemoState} from './demoState'
import {useCoffeeQuery} from './loader'
import {LANDING_PAGE_ID, LANDING_PAGE_QUERY, type LandingPageQueryResult} from './queries'
import {Sections} from './Sections'
import {useUiStrings} from './uiStrings'

export function HomePage() {
  const {variant, lang} = useDemoState()
  const t = useUiStrings()
  const {data, loading, error} = useCoffeeQuery<LandingPageQueryResult>(LANDING_PAGE_QUERY, {
    id: LANDING_PAGE_ID,
    lang,
  })

  const page = data?.page
  const latestProducts = data?.latestProducts ?? []

  return (
    <main>
      {loading && <LoadingBlock />}
      {error ? <ErrorBlock message={queryErrorMessage(error)} /> : null}
      {!loading && !error && !page && <EmptyBlock message={t.noLandingPage} />}
      {!loading && !error && page ? (
        <Sections page={page} latestProducts={latestProducts} activeVariant={variant} />
      ) : null}
    </main>
  )
}
