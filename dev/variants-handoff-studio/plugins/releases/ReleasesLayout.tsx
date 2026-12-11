// The Releases plugin's studio layout: tells the perspective cube which type each release row is (Bundle, Launch,
// Campaign, Recurring campaign, Test) and gives it a short window line ("Live until 26 Dec"). FUSE (11 Dec): the
// Release row is grouped by type. It adds a context only; the studio renders as before.
// Loaded with React.lazy from index.tsx, because it imports the internals `/lazy` entry (AGENTS.md: a plugin imports
// that entry only from code that is loaded dynamically).
import {useMemo} from 'react'
import {type LayoutProps} from 'sanity'
import {CubeValueDetailsProvider} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import {KIND_WORDS, menuReleases, STATE_WORDS} from '../_mock-lake/releases/contract'
import {type Workspace} from '../_mock-lake/releases/fixtures'
import {useReleases} from './useReleases'

export default function ReleasesLayout(props: LayoutProps & {workspace: Workspace}) {
  const {workspace, ...layoutProps} = props
  const {releases, now} = useReleases(workspace)
  const value = useMemo(() => {
    const menu = new Map(menuReleases(releases, now).map((m) => [m.releaseId, m]))
    const all = new Map(releases.map((r) => [r._id.replace('_.releases.', ''), r]))
    // The cube passes the short id (rWinterGifts). Releases the mock does not know get no detail: the cube then shows
    // core's own type for them.
    return (id: string) => {
      const short = id.replace('_.releases.', '')
      const r = all.get(short)
      if (!r) return undefined
      const m = menu.get(short)
      return {
        group: KIND_WORDS[r.metadata.releaseKind].label,
        detail: m?.windowText ?? STATE_WORDS[r.state],
      }
    }
  }, [releases, now])
  return (
    <CubeValueDetailsProvider value={value}>
      {layoutProps.renderDefault(layoutProps)}
    </CubeValueDetailsProvider>
  )
}
