// Checks the releases contract and mock in Node, no studio needed: node plugins/_mock-lake/releases/check.mts
// Each check is one rule from RELEASE-OBJECT-MODEL.md or a 10–12 Nov decision. Exits non-zero on the first failure.
/* oxlint-disable no-console -- a CLI script: it reports each check on stdout */
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

import {type VariantDefinition} from './contract.ts'

// The studio imports without extensions (bundler resolution). Node needs `.ts`, so add it for this folder only.
registerHooks({
  resolve(specifier: string, context: unknown, next: (s: string, c: unknown) => unknown) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      !/\.[cm]?[tj]s$/.test(specifier)
    )
      return next(`${specifier}.ts`, context)
    return next(specifier, context)
  },
})

const {
  keyOf,
  conditionsOf,
  setClash,
  armsLocked,
  ambientConditions,
  canOpenAnother,
  evaluateGates,
  openCount,
  PLAN_LIMITS,
  campaignWindows,
  isLocaleLaunch,
  isReleaseError,
  joinedAfterSchedule,
  plainSentence,
  servedLane,
  menuReleases,
  testEndDate,
  transitionsFor,
} = await import('./contract.ts')
const {definitionsFor, indexFor, releasesFor} = await import('./fixtures.ts')
const lake = await import('./mockLake.ts')
const {surfacesFor} = await import('./surfaces.ts')

let n = 0
const check = async (name: string, fn: () => void | Promise<void>) => {
  await fn()
  n++
  console.log(`✓ ${name}`)
}

for (const ws of ['growth', 'enterprise'] as const) lake.reset(ws)
const E = 'enterprise' as const
const G = 'growth' as const

await check('fixtures: every member and criteria value points at a lane that exists', () => {
  for (const ws of [G, E]) {
    const index = indexFor(ws)
    for (const r of lake.listReleases(ws))
      for (const m of [...r.membership.explicit, ...(r.membership.frozen ?? [])])
        assert.ok(
          index.some((e) => e.group === m.group && e.lane === m.lane),
          `${ws} ${r._id}: ${m.group}/${m.lane}`,
        )
  }
})

await check('D2: a test’s end date comes from its release, read only', () => {
  const blurb = lake.getRelease(E, 'rBlurbTest')!
  assert.deepEqual(testEndDate(blurb), {
    at: '2027-01-04T00:00:00.000Z',
    source: 'armed',
    readOnly: true,
  })
  assert.equal(testEndDate(lake.getRelease(E, 'rWinterGifts')!), undefined)
})

await check('X2: a live test’s arms are locked', () => {
  assert.equal(armsLocked(lake.getRelease(E, 'rBlurbTest')!), true)
  const err = lake.dispatch(E, {
    type: 'sanity.action.release.edit',
    releaseId: 'rBlurbTest',
    patch: {
      experiment: {
        provider: 'vercel-flags',
        testKey: 'blurb',
        arms: ['exp-blurb-a'],
        winnerRule: 'manual',
      },
    },
  })
  assert.equal(err?.code, 'armsLocked')
})

await check('P3: campaign windows are read from releases', () => {
  const w = campaignWindows(lake.listReleases(E), 'winter-gifts')
  assert.equal(w[0].start, '2026-12-01T00:00:00.000Z')
  assert.equal(w[0].end, '2026-12-26T23:59:00.000Z')
})

await check('serving: a live campaign is ambient; the composed address wins by specificity', () => {
  const rs = lake.listReleases(E)
  assert.deepEqual(ambientConditions(rs), {campaign: 'winter-gifts'})
  const args = {
    group: 'book-lighthouse',
    releases: rs,
    index: indexFor(E),
    definitions: definitionsFor(E),
  }
  assert.equal(servedLane({...args, request: {}}).lane, 'cmp-winter-gifts')
  assert.equal(
    servedLane({...args, request: {audience: 'loyal-customers'}}).lane,
    keyOf(['cmp-winter-gifts', 'aud-loyal-customers']),
  )
  assert.equal(servedLane({...args, group: 'book-rail', request: {}}).lane, 'default') // its Winter gifts version is not published
})

await check(
  'why: a non-campaign lane never names a live release (a live test must not explain a locale version)',
  () => {
    const args = {
      releases: lake.listReleases(E),
      index: indexFor(E),
      definitions: definitionsFor(E),
    }
    const de = servedLane({...args, group: 'book-salt', request: {locale: 'de-DE'}})
    // Kim's matrix C6 publishes book-salt in de-DE: the locale version is served, and no live release explains it.
    assert.equal(de.lane, 'loc-de-de')
    assert.doesNotMatch(de.why, /is live/)
    const gb = servedLane({...args, group: 'book-salt', request: {locale: 'en-GB'}})
    assert.equal(gb.lane, 'loc-en-gb')
    assert.doesNotMatch(gb.why, /is live/)
    assert.match(gb.why, /locale: en-GB/)
    const students = servedLane({
      ...args,
      group: 'book-winterhold',
      request: {audience: 'students'},
    })
    assert.equal(students.lane, 'cmp-winter-gifts') // same specificity as Students; the campaign's priority (60) beats the audience's (20)
    assert.match(students.why, /"Winter gifts" is live/)
  },
)

await check(
  'R1: the locale chain first, audience preferred at each step (Kim’s de-AT example)',
  () => {
    // MV: three one-attribute definitions; the five versions are sets of them.
    const defs: VariantDefinition[] = [
      {
        id: 'de-at',
        title: 'de-AT',
        dimension: 'locale',
        value: 'de-AT',
        conditions: {locale: 'de-AT'},
        priority: 100,
      },
      {
        id: 'de-de',
        title: 'de-DE',
        dimension: 'locale',
        value: 'de-DE',
        conditions: {locale: 'de-DE'},
        priority: 100,
      },
      {
        id: 'loyal',
        title: 'Loyal',
        dimension: 'audience',
        value: 'loyal',
        conditions: {audience: 'loyal'},
        priority: 20,
      },
    ]
    const L = (ids: string[]) => ({
      group: 'g',
      title: 'G',
      schemaType: 'book',
      lane: keyOf(ids),
      definitions: [...ids].sort(),
      conditions: conditionsOf(ids, defs),
      hasPublished: true,
      hasDraft: false,
      validation: 'ok' as const,
    })
    const sets = [['loyal', 'de-at'], ['de-at'], ['loyal', 'de-de'], ['de-de'], ['loyal']]
    const order = sets.map(keyOf)
    const serve = (have: string[]) =>
      servedLane({
        group: 'g',
        request: {audience: 'loyal'},
        localeChain: ['de-AT', 'de-DE'],
        releases: [],
        definitions: defs,
        index: sets.filter((ids) => have.includes(keyOf(ids))).map(L),
      })
    // Remove the winner each time: the next one in Kim's order must win.
    for (let i = 0; i < order.length; i++)
      assert.equal(serve(order.slice(i)).lane, order[i], `step ${i}`)
    assert.equal(serve([]).lane, 'default')
    assert.deepEqual(serve(['de-de', 'loyal']).locale, {kind: 'fallback', value: 'de-DE'})
    assert.deepEqual(serve(order).locale, {kind: 'own', value: 'de-AT'})
    assert.deepEqual(serve(['loyal']).locale, {kind: 'none'})
    assert.match(
      serve(['de-de', 'loyal']).why,
      /de-AT has no matching version, so de-DE is used as its fallback/,
    )
    assert.match(serve(['loyal']).why, /the source language is served/)
  },
)

await check(
  'R1b: within one locale, priority decides campaign vs audience (60 beats 20 unless an editor ranks it)',
  () => {
    const args = {
      releases: lake.listReleases(E),
      index: indexFor(E),
      definitions: definitionsFor(E),
    }
    assert.equal(
      servedLane({...args, group: 'book-winterhold', request: {audience: 'students'}}).lane,
      'cmp-winter-gifts',
    )
    const ranked = definitionsFor(E).map((d) =>
      d.id === 'aud-students' ? {...d, priority: 80} : d,
    )
    assert.equal(
      servedLane({
        ...args,
        definitions: ranked,
        group: 'book-winterhold',
        request: {audience: 'students'},
      }).lane,
      'aud-students',
    )
  },
)

await check(
  'localeCoverage: a source-language campaign warns per missing language, and never blocks',
  () => {
    const winter = lake.getRelease(E, 'rWinterGifts')!
    const gate = evaluateGates(winter, indexFor(E)).find((g) => g.kind === 'localeCoverage')!
    assert.equal(gate.result, 'warns')
    assert.equal(gate.required, false)
    // With Kim's matrix, Lighthouse, Harvest and Winterhold are published in de-DE (C5, C7, C8), so a source-language
    // campaign version misses those readers. The composed de-DE and fr-FR members (C1, C9) cover their own locale.
    assert.deepEqual(gate.missingLocales, [
      {group: 'book-lighthouse', lane: 'cmp-winter-gifts', locales: ['de-DE', 'en-GB']},
      {group: 'book-harvest', lane: 'cmp-winter-gifts', locales: ['de-DE', 'fr-FR']},
      {group: 'book-winterhold', lane: 'cmp-winter-gifts', locales: ['de-DE']},
      {
        group: 'book-lighthouse',
        lane: keyOf(['cmp-winter-gifts', 'aud-loyal-customers']),
        locales: ['de-DE', 'en-GB'],
      },
    ])
    // A bundle has no coverage gate; a warning never stops Schedule.
    assert.equal(
      evaluateGates(lake.getRelease(G, 'rGermanLaunch')!, indexFor(G)).some(
        (g) => g.kind === 'localeCoverage',
      ),
      false,
    )
    assert.ok(
      evaluateGates(winter, indexFor(E)).every(
        (g) => g.kind !== 'localeCoverage' || g.result !== 'blocks',
      ),
    )
  },
)

await check('flip never writes Default; ending returns to Default as it is now', () => {
  assert.equal(
    lake.dispatch(E, {type: 'sanity.action.release.end', releaseId: 'rWinterGifts'}),
    undefined,
  )
  assert.equal(lake.getRelease(E, 'rWinterGifts')!.state, 'ended')
  assert.deepEqual(ambientConditions(lake.listReleases(E)), {})
  assert.equal(
    servedLane({
      group: 'book-lighthouse',
      request: {},
      releases: lake.listReleases(E),
      index: indexFor(E),
      definitions: definitionsFor(E),
    }).lane,
    'default',
  )
})

await check('no Paused state: pause = end, then run again', () => {
  assert.ok(
    !transitionsFor(lake.getRelease(E, 'rWinterGifts')!).some((t) => /pause/i.test(t.label)),
  )
  assert.equal(
    lake.dispatch(E, {
      type: 'sanity.action.release.runAgain',
      releaseId: 'rWinterGifts',
      intendedStartAt: '2026-12-12T00:00:00.000Z',
      intendedEndAt: '2026-12-26T23:59:00.000Z',
    }),
    undefined,
  )
  assert.equal(lake.getRelease(E, 'rWinterGifts')!.state, 'armed')
})

await check('membership frozen at schedule; later matches show as joined after scheduling', () => {
  const r = lake.getRelease(E, 'rWinterGifts')!
  // MV (matrix C6): Salt & Ember's de-DE · Winter gifts · Loyal version belongs to Loyal early access, and it also
  // matches the Winter gifts criteria, so it shows here as joined later. One version, two releases' criteria.
  assert.deepEqual(
    joinedAfterSchedule(r, indexFor(E)).map((m) => m.group),
    ['book-rail', 'book-salt'],
  )
})

await check('clock: timers move armed → live → ended; experiments then await a winner', () => {
  lake.setNow(E, '2026-12-13T00:00:00.000Z')
  assert.equal(lake.getRelease(E, 'rWinterGifts')!.state, 'live')
  lake.setNow(E, '2027-01-05T00:00:00.000Z')
  assert.equal(lake.getRelease(E, 'rWinterGifts')!.state, 'ended')
  assert.equal(lake.getRelease(E, 'rBlurbTest')!.state, 'ended')
  assert.equal(
    lake.dispatch(E, {
      type: 'sanity.action.release.pickWinner',
      releaseId: 'rBlurbTest',
      arm: 'exp-nope',
    })?.code,
    'notAnArm',
  )
  assert.equal(
    lake.dispatch(E, {
      type: 'sanity.action.release.pickWinner',
      releaseId: 'rBlurbTest',
      arm: 'exp-blurb-b',
    }),
    undefined,
  )
  assert.equal(lake.getRelease(E, 'rBlurbTest')!.state, 'settled')
})

await check('locale launch: reads as one, and the gate names the failing translation', () => {
  const r = lake.getRelease(G, 'rGermanLaunch')!
  assert.equal(isLocaleLaunch(r, indexFor(G)), true)
  assert.match(
    plainSentence(r, indexFor(G), definitionsFor(G)),
    /Publish 4 language versions together/,
  )
  const err = lake.dispatch(G, {type: 'sanity.action.release.schedule', releaseId: 'rGermanLaunch'})
  assert.equal(err?.code, 'gatesBlock')
  if (err?.code === 'gatesBlock')
    assert.deepEqual(
      err.failing[0].failing.map((m) => m.group),
      ['book-field-guide'],
    )
})

await check(
  'I7 and campaigns: a campaign needs an end to schedule; an end before the start is refused',
  () => {
    assert.equal(
      lake.dispatch(E, {type: 'sanity.action.release.schedule', releaseId: 'rLoyalEarly'})?.code,
      'windowInvalid',
    )
    assert.equal(
      lake.dispatch(E, {
        type: 'sanity.action.release.edit',
        releaseId: 'rLoyalEarly',
        patch: {intendedEndAt: '2026-11-01T00:00:00.000Z'},
      })?.code,
      'windowInvalid',
    )
  },
)

await check('I6: two live flips on the same lane are refused', () => {
  const create = lake.dispatch(E, {
    type: 'sanity.action.release.create',
    releaseId: 'rDup',
    metadata: {
      title: 'Duplicate',
      releaseKind: 'campaign',
      behaviour: 'flip',
      owner: {kind: 'team', id: 'm', name: 'Marketing'},
      intendedStartAt: '2027-10-05T00:00:00.000Z',
      intendedEndAt: '2027-10-06T00:00:00.000Z',
      gates: [],
    },
    criteria: {dimension: {campaign: 'halloween'}},
  })
  assert.equal(create, undefined)
  const err = lake.dispatch(E, {type: 'sanity.action.release.schedule', releaseId: 'rDup'})
  assert.equal(err?.code, 'doubleLive')
})

await check('legacy releases list beside new ones and never get flip or end', () => {
  const legacy = lake.getRelease(E, 'rE9m3')!
  assert.ok(transitionsFor(legacy).every((t) => t.status === 'today'))
  assert.equal(
    lake.dispatch(E, {type: 'sanity.action.release.end', releaseId: 'rE9m3'})?.code,
    'legacyRelease',
  )
})

await check('recurring: Halloween re-arms a year later when it ends', () => {
  lake.setNow(E, '2027-11-01T00:00:00.000Z')
  const h = lake.getRelease(E, 'rHalloween')!
  assert.equal(h.state, 'armed')
  assert.equal(h.startAt, '2028-10-01T00:00:00.000Z')
})

await check('D12: Growth previews Releases, 3 open at a time, publish-together only', () => {
  lake.reset(G)
  const meta = (kind: 'bundle' | 'campaign') => ({
    title: 'New',
    releaseKind: kind,
    behaviour: kind === 'bundle' ? ('publishNow' as const) : ('flip' as const),
    owner: {kind: 'user' as const, id: 'me', name: 'Me'},
    gates: [],
  })
  assert.equal(openCount(lake.listReleases(G)), 2) // German launch (planning) + Spring list (scheduled); the en-GB launch is done
  assert.equal(
    lake.dispatch(G, {
      type: 'sanity.action.release.create',
      releaseId: 'rCampaign',
      metadata: meta('campaign'),
    })?.code,
    'kindNotInPlan',
  )
  assert.equal(
    lake.dispatch(G, {
      type: 'sanity.action.release.create',
      releaseId: 'rThird',
      metadata: meta('bundle'),
    }),
    undefined,
  )
  assert.equal(
    lake.dispatch(G, {
      type: 'sanity.action.release.create',
      releaseId: 'rFourth',
      metadata: meta('bundle'),
    })?.code,
    'openLimit',
  )
  // Finishing one frees a slot; Enterprise has no limit.
  assert.equal(
    lake.dispatch(G, {type: 'sanity.action.release.archive', releaseId: 'rThird'}),
    undefined,
  )
  assert.equal(
    lake.dispatch(G, {
      type: 'sanity.action.release.create',
      releaseId: 'rFourth',
      metadata: meta('bundle'),
    }),
    undefined,
  )
  assert.equal(canOpenAnother(lake.listReleases(E), PLAN_LIMITS.enterprise), true)
})

await check(
  'growth matches the reseed: five locales, nothing else, so every lane is a locale lane',
  () => {
    assert.deepEqual(
      definitionsFor(G)
        .map((d) => d.conditions.locale)
        .sort(),
      ['da-DK', 'de-AT', 'de-DE', 'en-GB', 'fr-FR'],
    )
    assert.ok(
      indexFor(G).every(
        (e) => e.lane === 'default' || Object.keys(e.conditions).join() === 'locale',
      ),
    )
  },
)

await check(
  'shared clock: moving it anywhere runs the release timers on the next read',
  async () => {
    const clock = await import('../clock.ts')
    lake.reset(E)
    assert.equal(lake.getRelease(E, 'rWinterGifts')!.state, 'live')
    clock.setClock(E, '2026-12-27T00:00:00.000Z') // as if Personalization or Localization moved it
    assert.equal(lake.now(E), '2026-12-27T00:00:00.000Z')
    assert.equal(lake.getRelease(E, 'rWinterGifts')!.state, 'ended')
    lake.reset(E)
    assert.equal(lake.now(E), clock.CLOCK_START)
    assert.equal(lake.getRelease(E, 'rWinterGifts')!.state, 'live')
  },
)

await check('every surface line has a status; tests get end and pick-winner', () => {
  lake.reset(E)
  const lines = surfacesFor(lake.getRelease(E, 'rBlurbTest')!)
  assert.ok(lines.every((l) => l.status))
  assert.ok(lines.some((l) => l.code.includes('pickWinner')))
})

assert.equal(isReleaseError({code: 'x'}), true)
await check(
  'MV1: every version key is keyOf its sorted, unique definitions; no id contains __',
  () => {
    for (const ws of [G, E]) {
      const defs = definitionsFor(ws)
      for (const d of defs) assert.ok(!d.id.includes('__'), d.id)
      for (const e of indexFor(ws)) {
        assert.deepEqual(e.definitions, [...new Set(e.definitions)].sort(), `${ws} ${e.lane}`)
        assert.equal(e.lane, keyOf(e.definitions))
        assert.deepEqual(e.conditions, conditionsOf(e.definitions, defs))
      }
    }
  },
)

await check('MV2 (D4): a set has one value per dimension; seeded sets are all valid', () => {
  const defs = definitionsFor(E)
  assert.equal(setClash(['loc-de-de', 'loc-fr-fr'], defs), 'locale')
  for (const e of indexFor(E)) assert.equal(setClash(e.definitions, defs), undefined, e.lane)
})

await check(
  "MV3: specificity, then the set's highest priority, then the key; why names the rule",
  () => {
    const rs = lake.listReleases(E)
    const args = {releases: rs, index: indexFor(E), definitions: definitionsFor(E)}
    const s = servedLane({
      ...args,
      group: 'book-winterhold',
      request: {audience: 'loyal-customers'},
      localeChain: ['de-DE'],
    })
    assert.equal(s.lane, keyOf(['loc-de-de', 'aud-loyal-customers']))
    assert.match(s.why, /de-DE · Loyal customers/)
    const w = servedLane({
      ...args,
      group: 'book-lighthouse',
      request: {audience: 'loyal-customers'},
    })
    assert.match(w.why, /most specific/)
  },
)

await check('MV4: criteria match a version when any definition in its set matches', () => {
  const byLocale = lake.matchingVersions(E, {dimension: {locale: 'de-DE'}}).map((m) => m.lane)
  assert.ok(byLocale.includes(keyOf(['loc-de-de', 'aud-loyal-customers'])))
  const byAudience = lake.matchingVersions(E, {dimension: {audience: 'loyal-customers'}})
  assert.ok(byAudience.some((m) => m.lane === keyOf(['loc-de-de', 'aud-loyal-customers'])))
  // Counted once per version, never once per definition.
  const keys = byAudience.map((m) => `${m.group}::${m.lane}`)
  assert.equal(new Set(keys).size, keys.length)
})

await check(
  'MV5 (matrix C2): two 2-sets tie on specificity and priority; the lane key decides, and why says so',
  () => {
    const s2 = servedLane({
      group: 'book-cartographer',
      request: {audience: 'loyal-customers'},
      localeChain: ['de-DE'],
      releases: lake.listReleases(E),
      index: indexFor(E),
      definitions: definitionsFor(E),
    })
    assert.equal(s2.lane, keyOf(['loc-de-de', 'aud-loyal-customers']))
    assert.match(s2.why, /ties on specificity and priority/)
  },
)

await check(
  'MV6: a scoped flip (early access for loyal customers) makes its campaign ambient for loyal readers only',
  () => {
    // Only the early-access flip is live: Winter gifts' own flip has ended, so nothing else makes it ambient.
    const rs = lake
      .listReleases(E)
      .map((r) =>
        r._id === '_.releases.rLoyalEarly'
          ? {...r, state: 'live' as const}
          : r._id === '_.releases.rWinterGifts'
            ? {...r, state: 'ended' as const}
            : r,
      )
    assert.deepEqual(ambientConditions(rs), {}, 'no reader: a scoped flip adds nothing')
    assert.deepEqual(ambientConditions(rs, {conditions: {audience: 'loyal-customers'}}), {
      campaign: 'winter-gifts',
    })
    assert.deepEqual(ambientConditions(rs, {conditions: {audience: 'students'}}), {})
    const serve = (request: Record<string, string>) =>
      servedLane({
        group: 'book-lighthouse',
        request,
        releases: rs,
        index: indexFor(E),
        definitions: definitionsFor(E),
      })
    const loyal = serve({audience: 'loyal-customers'})
    const entry = indexFor(E).find((e) => e.group === 'book-lighthouse' && e.lane === loyal.lane)
    assert.ok(entry?.definitions.includes('cmp-winter-gifts'), `loyal reader got ${loyal.lane}`)
    assert.equal(serve({audience: 'students'}).lane, 'default')
    assert.equal(serve({}).lane, 'default')
  },
)

await check(
  'MV7 (spec v0.4 M4, matrix C12): specificity, then the narrowest market, then priority; a group contains its members',
  () => {
    const args = {
      group: 'book-field-guide',
      releases: lake.listReleases(E),
      index: indexFor(E),
      definitions: definitionsFor(E),
      localeChain: ['de-DE'],
    }
    const de = servedLane({...args, request: {market: 'DE'}})
    assert.equal(de.lane, keyOf(['loc-de-de', 'mkt-germany']))
    assert.match(de.why, /narrower market \(Germany, not DACH\)/)
    assert.equal(
      servedLane({...args, request: {market: 'DE', audience: 'loyal-customers'}}).lane,
      keyOf(['aud-loyal-customers', 'loc-de-de', 'mkt-dach']),
    )
    assert.equal(
      servedLane({...args, request: {market: 'CH'}}).lane,
      keyOf(['loc-de-de', 'mkt-dach']),
    )
    assert.equal(
      servedLane({...args, request: {market: 'AT'}}).lane,
      keyOf(['loc-de-de', 'mkt-austria']),
    )
  },
)

await check(
  'MV8 (MR2): a flip scoped to a market group makes its campaign ambient for readers in a member country only',
  () => {
    // Early access scoped to DACH instead of an audience; only this flip is live.
    const rs = lake.listReleases(E).map((r) =>
      r._id === '_.releases.rLoyalEarly'
        ? {
            ...r,
            state: 'live' as const,
            membership: {
              ...r.membership,
              criteria: {dimension: {campaign: 'winter-gifts', market: 'dach'}},
            },
          }
        : r._id === '_.releases.rWinterGifts'
          ? {...r, state: 'ended' as const}
          : r,
    )
    const defs = definitionsFor(E)
    const ambient = (market?: string) =>
      ambientConditions(rs, {conditions: market ? {market} : {}}, defs)
    assert.deepEqual(ambient('DE'), {campaign: 'winter-gifts'}, 'ISO code of a member')
    assert.deepEqual(ambient('germany'), {campaign: 'winter-gifts'}, 'a member country value')
    assert.deepEqual(ambient('AT'), {campaign: 'winter-gifts'})
    assert.deepEqual(ambient('FR'), {}, 'not a member')
    assert.deepEqual(ambient(), {}, 'no market: the scope does not hold')
    const served = servedLane({
      group: 'book-lighthouse',
      request: {market: 'DE'},
      releases: rs,
      index: indexFor(E),
      definitions: defs,
    })
    const entry = indexFor(E).find((e) => e.group === 'book-lighthouse' && e.lane === served.lane)
    assert.ok(entry?.definitions.includes('cmp-winter-gifts'), `DE reader got ${served.lane}`)
  },
)

await check(
  'MV9 (RL1): the Release row lists merge and publish-now releases only, undated first, then latest first',
  () => {
    const ent = lake.releasesForMenu(E)
    assert.deepEqual(
      ent.map((r) => r.releaseId),
      ['rE9m3', 'rGermanLaunch'],
      'no flips (Winter gifts, Halloween, early access), no tests',
    )
    assert.equal(ent[0].windowText, 'No date yet')
    // Fresh fixtures: an earlier check creates a fourth Growth release in the shared mock store.
    const growth = menuReleases(releasesFor('growth'), lake.now('growth'))
    assert.deepEqual(
      growth.map((r) => r.releaseId),
      ['rSpringList', 'rGermanLaunch'],
      'English (UK) launch is Done, so it is history, not a pick',
    )
    assert.equal(growth[0].stateWords, 'Scheduled')
    assert.match(growth[0].windowText, /^Scheduled for 1 Feb 2027$/)
    assert.equal(growth[0].tone, 'primary')
  },
)

console.log(`\n${n} checks passed`)
