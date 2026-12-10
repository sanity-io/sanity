// TOOLING BRANCH ONLY (multi-dimension prototype, not upstream). A document pane's own perspective (LOCAL-CUBE-PLAN,
// rules decided 20–21 Oct, E9 and F2; L5b adopted 11 Dec):
//   - a pane starts at the global address and says nothing (no pane params);
//   - changing a value in the pane's cube makes it local: the pane params hold the WHOLE address, so the pane keeps it
//     when the navbar changes;
//   - "Follow global perspective" clears the params, the one way back;
//   - L5b: when the local address equals the global one (either side moved), the params are cleared and the pane
//     follows again, quietly.
// The params live in the pane's router params, so the URL keeps each pane's own address.
import {useCallback, useEffect, useMemo} from 'react'
import {useRouter} from 'sanity/router'

import {type CubeScope} from '../../../core/perspective/navbar/cube/PerspectiveCube'
import {usePaneRouter} from '../../components/paneRouter/usePaneRouter'

const NONE = '-'
const KEYS = ['localPerspective', 'localVariant', 'localExcluded'] as const

export interface PaneAddress {
  perspective: string | null
  variant: string | null
  excluded: string[]
}

const fromParam = (value: string | undefined) => (!value || value === NONE ? null : value)
const listOf = (value: string | undefined) =>
  !value || value === NONE ? [] : value.split(',').filter(Boolean)
const sameAddress = (a: PaneAddress, b: PaneAddress) =>
  a.perspective === b.perspective &&
  a.variant === b.variant &&
  [...a.excluded].sort().join(',') === [...b.excluded].sort().join(',')

/** @internal `keepInStep` runs L5b; only the pane's provider passes it, so it runs once per pane. */
export function usePaneAddress(keepInStep = false): {
  local: boolean
  global: PaneAddress
  address: PaneAddress
  write: (next: PaneAddress) => void
  follow: () => void
} {
  const router = useRouter()
  const {params, setParams} = usePaneRouter()

  const sticky = router.stickyParams
  const global = useMemo<PaneAddress>(
    () => ({
      perspective:
        typeof sticky.perspective === 'string' &&
        sticky.perspective &&
        sticky.perspective !== 'drafts'
          ? sticky.perspective
          : null,
      variant: typeof sticky.variant === 'string' && sticky.variant ? sticky.variant : null,
      excluded:
        typeof sticky.excludedPerspectives === 'string' ? listOf(sticky.excludedPerspectives) : [],
    }),
    [sticky.perspective, sticky.variant, sticky.excludedPerspectives],
  )

  const local = KEYS.some((key) => params?.[key] !== undefined)
  const address = useMemo<PaneAddress>(
    () =>
      local
        ? {
            perspective: fromParam(params?.localPerspective),
            variant: fromParam(params?.localVariant),
            excluded: listOf(params?.localExcluded),
          }
        : global,
    [global, local, params?.localPerspective, params?.localVariant, params?.localExcluded],
  )

  const withoutLocal = useCallback(() => {
    const rest: Record<string, string | undefined> = {...params}
    for (const key of KEYS) delete rest[key]
    return rest
  }, [params])

  const follow = useCallback(() => setParams(withoutLocal()), [setParams, withoutLocal])

  const write = useCallback(
    (next: PaneAddress) => {
      if (sameAddress(next, global)) {
        setParams(withoutLocal())
        return
      }
      setParams({
        ...withoutLocal(),
        localPerspective: next.perspective ?? NONE,
        localVariant: next.variant ?? NONE,
        localExcluded: next.excluded.length ? next.excluded.join(',') : NONE,
      })
    },
    [global, setParams, withoutLocal],
  )

  // L5b: the navbar moved to the pane's address, so the pane follows again.
  const matches = keepInStep && local && sameAddress(address, global)
  useEffect(() => {
    if (matches) setParams(withoutLocal())
  }, [matches, setParams, withoutLocal])

  return {local, global, address, write, follow}
}

/** The pane's scope for the cube menu: reads the pane's address, writes pane params. @internal */
export function usePaneCubeScope(): CubeScope {
  const {local, address, write, follow} = usePaneAddress()
  return {
    kind: 'pane',
    local,
    follow,
    perspective: address.perspective,
    variant: address.variant,
    excluded: address.excluded,
    setPerspective: (next, keepBase) =>
      write({...address, perspective: next, excluded: keepBase ? address.excluded : []}),
    setVariant: (next) => write({...address, variant: next}),
    toggleExcludedDrafts: () =>
      write({
        ...address,
        excluded: address.excluded.includes('drafts')
          ? address.excluded.filter((id) => id !== 'drafts')
          : [...address.excluded, 'drafts'],
      }),
    apply: (next) => write({perspective: next.perspective, variant: next.variant, excluded: []}),
    reset: () => write({perspective: null, variant: null, excluded: []}),
  }
}
