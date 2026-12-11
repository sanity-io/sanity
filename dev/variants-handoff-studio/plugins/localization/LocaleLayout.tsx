// The Localization plugin's studio layout: gives the perspective cube a detail line and a plan lock for each Locale
// row ("10 of 18 · 56% · falls back to de-DE"). It adds a context only; the studio renders as before.
// Loaded with React.lazy from index.tsx, because it imports the internals `/lazy` entry (AGENTS.md: a plugin
// imports that entry only from code that is loaded dynamically).
import {useMemo} from 'react'
import {type LayoutProps} from 'sanity'
import {CubeValueDetailsProvider} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import {cubeValueDetails, localeMenuRows, useLocaleCoverage} from './coverage'
import {type LocalizationPlan} from './plan'

export default function LocaleLayout(props: LayoutProps & {plan: LocalizationPlan}) {
  const {plan, ...layoutProps} = props
  const {coverage} = useLocaleCoverage(plan)
  const value = useMemo(
    () => (coverage ? cubeValueDetails(localeMenuRows(coverage)) : () => undefined),
    [coverage],
  )
  return (
    <CubeValueDetailsProvider value={value}>
      {layoutProps.renderDefault(layoutProps)}
    </CubeValueDetailsProvider>
  )
}
