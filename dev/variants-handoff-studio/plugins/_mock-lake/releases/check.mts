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
  liveCampaignReleases,
  scheduleOf,
  resolveMembers,
  apply,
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

const WINTER = '_.releases.rWinterGifts'
/** FUSE B: Winter gifts' lanes carry its hidden definition, `cmp-winter-gifts`. */
const CMP = 'cmp-winter-gifts'
const wg = (...ids: string[]) => keyOf([CMP, ...ids])
const held = (ws: 'enterprise' | 'growth', group: string) =>
  indexFor(ws).filter((e) => e.group === group && e.conditions.campaign === 'winter-gifts')

await check('P3: campaign windows are read from releases (FUSE: by the release slug)', () => {
  const w = campaignWindows(lake.listReleases(E), 'winter-gifts')
  assert.equal(w.length, 1)
  assert.equal(w[0].start, '2026-11-24T00:00:00.000Z')
  assert.equal(w[0].end, '2026-12-26T23:59:00.000Z')
  assert.deepEqual(
    scheduleOf(lake.getRelease(E, 'rWinterGifts')!).map((r) => r.id),
    ['early', 'everyone'],
  )
})

await check(
  'FUSE F1 (B): a live campaign serves its lanes; the campaign definitions are hidden, never a reader condition',
  () => {
    const rs = lake.listReleases(E)
    const cmp = definitionsFor(E).filter((d) => d.dimension === 'campaign')
    assert.ok(
      cmp.length > 0 && cmp.every((d) => d.hidden),
      'campaign definitions exist and are hidden',
    )
    assert.ok(
      definitionsFor(G).every((d) => d.dimension !== 'campaign'),
      'Growth has no campaigns',
    )
    const args = {
      group: 'book-lighthouse',
      releases: rs,
      index: indexFor(E),
      definitions: definitionsFor(E),
    }
    const all = servedLane({...args, request: {}})
    assert.equal(all.lane, wg())
    assert.equal(all.release, WINTER)
    assert.match(
      all.why,
      /^Winter gifts · Default is served/,
      'the hidden definition never names a version',
    )
    // A reader cannot ask for a campaign: the key is ignored as a request, and the campaign is not live for nothing.
    const loyal = servedLane({...args, request: {audience: 'loyal-customers'}})
    assert.equal(loyal.lane, wg('aud-loyal-customers'))
    assert.equal(loyal.release, WINTER)
    assert.match(loyal.why, /"Winter gifts" is live/)
    // Tidewater: only Halloween has a lane here (C9 aside, in fr-FR), and Halloween is scheduled, not live.
    const tide = servedLane({...args, group: 'book-tidewater', request: {}})
    assert.equal(tide.lane, 'default')
    assert.equal(tide.release, undefined)
  },
)

await check(
  'why: a version outside a campaign never names a live release (a live test must not explain a locale version)',
  () => {
    const args = {
      releases: lake.listReleases(E),
      index: indexFor(E),
      definitions: definitionsFor(E),
    }
    // Kim's matrix C6 publishes book-salt in de-DE. Winter gifts has a de-DE · Loyal lane only, so a reader
    // with no audience gets the published locale version.
    const de = servedLane({...args, group: 'book-salt', request: {locale: 'de-DE'}})
    assert.equal(de.lane, 'loc-de-de')
    assert.equal(de.release, undefined)
    assert.doesNotMatch(de.why, /is live/)
    const gb = servedLane({...args, group: 'book-salt', request: {locale: 'en-GB'}})
    assert.equal(gb.lane, 'loc-en-gb')
    assert.match(gb.why, /locale: en-GB/)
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
  'FUSE F2: a live campaign wins in its scope, whatever an audience priority says; a campaign audience lane keeps it',
  () => {
    const args = {
      releases: lake.listReleases(E),
      index: indexFor(E),
      definitions: definitionsFor(E),
    }
    const students = (index = args.index, definitions = args.definitions) =>
      servedLane({
        ...args,
        index,
        definitions,
        group: 'book-winterhold',
        request: {audience: 'students'},
      })
    assert.equal(students().release, WINTER)
    assert.equal(students().lane, wg())
    const ranked = definitionsFor(E).map((d) =>
      d.id === 'aud-students' ? {...d, priority: 80} : d,
    )
    assert.equal(
      students(args.index, ranked).release,
      WINTER,
      'priority no longer ranks an audience over a campaign',
    )
    // To keep a Students version during the campaign, the editor adds a Students lane to the campaign.
    const plain = args.index.find(
      (e) => e.group === 'book-winterhold' && e.lane === 'aud-students',
    )!
    const withHeld = [
      ...args.index,
      {
        ...plain,
        lane: wg('aud-students'),
        definitions: [CMP, 'aud-students'].sort(),
        conditions: {...plain.conditions, campaign: 'winter-gifts'},
      },
    ]
    assert.equal(students(withHeld).lane, wg('aud-students'))
    assert.equal(students(withHeld).release, WINTER)
  },
)

await check(
  'FUSE rows: early access serves loyal readers before the campaign opens to everyone',
  () => {
    const args = {
      group: 'book-lighthouse',
      releases: lake.listReleases(E),
      index: indexFor(E),
      definitions: definitionsFor(E),
    }
    const early = '2026-11-26T12:00:00.000Z'
    const loyal = servedLane({...args, now: early, request: {audience: 'loyal-customers'}})
    assert.equal(loyal.release, WINTER)
    assert.match(loyal.why, /early access for loyal customers/)
    const other = servedLane({...args, now: early, request: {audience: 'students'}})
    assert.equal(other.release, undefined)
    assert.equal(
      servedLane({...args, now: early, request: {}}).release,
      undefined,
      'no reader: a scoped row adds nothing',
    )
    assert.equal(
      servedLane({...args, now: '2026-12-05T00:00:00.000Z', request: {}}).release,
      WINTER,
    )
    assert.equal(
      servedLane({...args, now: '2026-12-27T00:00:00.000Z', request: {}}).release,
      undefined,
    )
    assert.deepEqual(
      liveCampaignReleases(
        lake.listReleases(E),
        {conditions: {audience: 'loyal-customers'}},
        [],
        early,
      ).map((l) => l.row.id),
      ['early'],
    )
  },
)

await check(
  'localeCoverage: a campaign warns per language its lanes miss, and never blocks',
  () => {
    const winter = lake.getRelease(E, 'rWinterGifts')!
    const gate = evaluateGates(winter, indexFor(E)).find((g) => g.kind === 'localeCoverage')!
    assert.equal(gate.result, 'warns')
    assert.equal(gate.required, false)
    // Lighthouse, Harvest and Winterhold are published in de-DE (C5, C7, C8), and Winter gifts has only a
    // source-language lane for them, so those readers keep their own language. A de-DE or fr-FR campaign lane (C1, C9)
    // covers its language.
    const by = Object.fromEntries(
      gate.missingLocales!.map((m) => [`${m.group}:${m.lane}`, m.locales]),
    )
    assert.deepEqual(by[`book-lighthouse:${wg()}`], ['de-DE', 'en-GB'])
    assert.deepEqual(by[`book-winterhold:${wg()}`], ['de-DE'])
    assert.ok(!(`book-rail:${wg()}` in by), 'Rail has no published language version')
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
  assert.deepEqual(liveCampaignReleases(lake.listReleases(E)), [])
  assert.ok(held(E, 'book-lighthouse').length > 0, 'an ended campaign keeps the versions it holds')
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

await check(
  'FUSE B: a campaign’s members are its lanes (keyed by its slug); other releases never sweep them',
  () => {
    const r = lake.getRelease(E, 'rWinterGifts')!
    assert.deepEqual(joinedAfterSchedule(r, indexFor(E)), [])
    const members = resolveMembers(r, indexFor(E))
    const lanes = indexFor(E).filter((e) => e.conditions.campaign === 'winter-gifts')
    assert.equal(members.length, lanes.length)
    assert.deepEqual(
      r.membership.explicit,
      [],
      'the release stores no member list: the slug is the list',
    )
    // The German launch sweeps de-DE by criteria; Winter gifts' de-DE lanes stay out of it.
    const german = resolveMembers(lake.getRelease(E, 'rGermanLaunch')!, indexFor(E))
    assert.ok(german.every((m) => !m.lane.includes(CMP)))
    // Campaign lanes publish like any variant, so publishedVariant checks them again (it skipped held copies under A).
    const bf = releasesFor(E).find((x) => x._id === '_.releases.rBlackFriday26')!
    const unpublished = indexFor(E).map((e) =>
      e.group === 'book-harvest' && e.conditions.campaign === 'black-friday'
        ? {...e, hasPublished: false}
        : e,
    )
    const gate = evaluateGates(bf, unpublished).find((g) => g.kind === 'publishedVariant')!
    assert.equal(gate.result, 'blocks')
    assert.deepEqual(gate.failing, [{group: 'book-harvest', lane: keyOf(['cmp-black-friday'])}])
    // A reader cannot ask for a campaign lane: outside its window the request key is not enough.
    const after = servedLane({
      group: 'book-lighthouse',
      request: {campaign: 'black-friday'},
      releases: releasesFor(E),
      index: indexFor(E),
      definitions: definitionsFor(E),
    })
    assert.notEqual(after.lane, keyOf(['cmp-black-friday']))
  },
)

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
  'I7 and campaigns: a campaign needs an end to schedule; an end before the start is refused, per row too',
  () => {
    const create = lake.dispatch(E, {
      type: 'sanity.action.release.create',
      releaseId: 'rNoEnd',
      metadata: {
        title: 'No end',
        releaseKind: 'campaign',
        behaviour: 'flip',
        owner: {kind: 'team', id: 'm', name: 'Marketing'},
        intendedStartAt: '2027-03-01T00:00:00.000Z',
        gates: [],
      },
    })
    assert.equal(create, undefined)
    assert.equal(
      lake.dispatch(E, {type: 'sanity.action.release.schedule', releaseId: 'rNoEnd'})?.code,
      'windowInvalid',
    )
    assert.equal(
      lake.dispatch(E, {
        type: 'sanity.action.release.edit',
        releaseId: 'rNoEnd',
        patch: {intendedEndAt: '2026-11-01T00:00:00.000Z'},
      })?.code,
      'windowInvalid',
    )
    const row = lake.dispatch(E, {
      type: 'sanity.action.release.edit',
      releaseId: 'rNoEnd',
      patch: {
        intendedEndAt: '2027-03-10T00:00:00.000Z',
        schedule: [
          {id: 'uk', title: 'UK', scope: {market: 'GB'}, startAt: '2027-02-27T00:00:00.000Z'},
        ],
      },
    })
    assert.equal(row?.code, 'windowInvalid', 'a row may not start before its campaign')
  },
)

await check(
  'FUSE I6: overlapping campaigns on one document need different priorities; the higher one serves',
  () => {
    const base = lake.getRelease(E, 'rWinterGifts')!
    const index = [...indexFor(E)]
    const copy = (id: string, priority: number, state: 'live' | 'planning') => {
      const _id = `_.releases.${id}`
      // FUSE B: each copy has its own lane on Glass, keyed by its slug. They meet on the document group.
      index.push({
        ...index.find((e) => e.group === 'book-glass' && e.lane === 'default')!,
        lane: keyOf([`cmp-${id}`]),
        definitions: [`cmp-${id}`],
        conditions: {campaign: id},
        hasPublished: true,
      })
      return {
        ...base,
        _id,
        state,
        metadata: {
          ...base.metadata,
          title: id,
          slug: id,
          priority,
          schedule: undefined,
          intendedStartAt: '2026-12-05T00:00:00.000Z',
          intendedEndAt: '2026-12-20T00:00:00.000Z',
        },
        startAt: state === 'live' ? '2026-12-05T00:00:00.000Z' : undefined,
        endAt: state === 'live' ? '2026-12-20T00:00:00.000Z' : undefined,
        membership: {explicit: []},
      }
    }
    const a = copy('rGlassA', 60, 'live')
    const same = copy('rGlassB', 60, 'planning')
    const by = {kind: 'user' as const, id: 't'}
    const w = {releases: [a, same], index}
    const err = apply(
      w,
      {type: 'sanity.action.release.schedule', releaseId: same._id},
      {now: '2026-12-10T00:00:00.000Z', by},
    )
    assert.ok(isReleaseError(err) && err.code === 'doubleLive')
    assert.match((err as {hint?: string}).hint ?? '', /different priorities/)
    const higher = {...same, metadata: {...same.metadata, priority: 70}}
    const ok = apply(
      {releases: [a, higher], index},
      {type: 'sanity.action.release.schedule', releaseId: higher._id},
      {now: '2026-12-10T00:00:00.000Z', by},
    )
    assert.ok(!isReleaseError(ok), JSON.stringify(ok).slice(0, 300))
    // Both live: Winter gifts (60, also on Glass), A (60) and B (70). B serves, and the reason names the others.
    const live = [base, a, {...higher, state: 'live' as const}]
    const s = servedLane({
      group: 'book-glass',
      request: {},
      releases: live,
      index,
      definitions: definitionsFor(E),
    })
    assert.equal(s.release, higher._id)
    assert.match(s.why, /higher priority than/)
    // A test and a launch keep the strict rule (not changed here).
  },
)

await check(
  'FUSE E5: a test on campaign content has its arms in campaign lanes; the winner merges into the campaign copy',
  () => {
    const index = indexFor(E)
    const test = {
      ...lake.getRelease(E, 'rBlurbTest')!,
      _id: '_.releases.rWinterBlurb',
      state: 'planning' as const,
      startAt: undefined,
      endAt: undefined,
      metadata: {
        ...lake.getRelease(E, 'rBlurbTest')!.metadata,
        title: 'Winter blurb test',
        intendedStartAt: '2026-12-12T00:00:00.000Z',
        intendedEndAt: '2026-12-20T00:00:00.000Z',
        experiment: {
          provider: 'vercel-flags' as const,
          testKey: 'winter-blurb',
          arms: ['exp-blurb-a'],
          winnerRule: 'manual' as const,
          within: WINTER,
        },
      },
      membership: {explicit: [{group: 'book-lighthouse', lane: 'exp-blurb-a'}]},
    }
    const by = {kind: 'user' as const, id: 't'}
    const at = {now: '2026-12-11T00:00:00.000Z', by}
    // Fresh fixtures: earlier checks moved the shared clock and ended Winter gifts.
    const releases = [releasesFor(E).find((r) => r._id === WINTER)!, test]
    const loose = apply(
      {releases, index},
      {type: 'sanity.action.release.schedule', releaseId: test._id},
      at,
    )
    assert.ok(
      isReleaseError(loose) && loose.code === 'notInCampaign',
      'the arm has no version inside Winter gifts',
    )
    // FUSE B: the arm becomes a Winter gifts lane (its set plus `cmp-winter-gifts`).
    const arm = index.find((e) => e.group === 'book-lighthouse' && e.lane === 'exp-blurb-a')!
    const armHeld = [
      ...index,
      {
        ...arm,
        lane: wg('exp-blurb-a'),
        definitions: [CMP, 'exp-blurb-a'].sort(),
        conditions: {...arm.conditions, campaign: 'winter-gifts'},
      },
    ]
    const ok = apply(
      {releases, index: armHeld},
      {type: 'sanity.action.release.schedule', releaseId: test._id},
      at,
    )
    assert.ok(!isReleaseError(ok))
    // The arm is served inside the campaign when the provider assigns it (E4: the front end sends the arm).
    const s = servedLane({
      group: 'book-lighthouse',
      request: {experiment: 'blurb-a'},
      releases,
      index: armHeld,
      definitions: definitionsFor(E),
    })
    assert.equal(s.lane, wg('exp-blurb-a'))
    assert.equal(s.release, WINTER)
    const ended = {...test, state: 'ended' as const}
    const won = apply(
      {releases: [releases[0], ended], index: armHeld},
      {type: 'sanity.action.release.pickWinner', releaseId: test._id, arm: 'exp-blurb-a'},
      at,
    )
    if (isReleaseError(won)) throw new Error(won.code)
    assert.match(won.releases[1].log.at(-1)!.text, /campaign's own Default copy/)
  },
)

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
  'MV5 (matrix C2, FUSE F2): a loyal German reader gets Winter gifts’ de-DE copy while it is live, else de-DE · Loyal',
  () => {
    // Before the fuse, C2 was a tie between de-DE · Loyal and de-DE · Winter gifts, decided by the lane key. Fused,
    // the live campaign wins in its scope (F2). Kim's reseed rewrites C2; the key tiebreak is covered by R1.
    const fresh = releasesFor(E)
    const serve = (releases: typeof fresh) =>
      servedLane({
        group: 'book-cartographer',
        request: {audience: 'loyal-customers'},
        localeChain: ['de-DE'],
        releases,
        index: indexFor(E),
        definitions: definitionsFor(E),
      })
    const live = serve(fresh)
    assert.equal(live.lane, wg('loc-de-de'))
    assert.equal(live.release, WINTER)
    const ended = serve(fresh.map((r) => (r._id === WINTER ? {...r, state: 'ended' as const} : r)))
    assert.equal(ended.lane, keyOf(['loc-de-de', 'aud-loyal-customers']))
    assert.equal(ended.release, undefined)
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
  'MV8 (MR2): a schedule row scoped to a market group serves readers in a member country only',
  () => {
    const rs = releasesFor(E).map((r) =>
      r._id === WINTER
        ? {
            ...r,
            metadata: {
              ...r.metadata,
              schedule: [{id: 'dach', title: 'DACH', scope: {market: 'dach'}}],
            },
          }
        : r,
    )
    const defs = definitionsFor(E)
    const serve = (market?: string) =>
      servedLane({
        group: 'book-glass',
        request: market ? {market} : {},
        releases: rs,
        index: indexFor(E),
        definitions: defs,
      }).release
    assert.equal(serve('DE'), WINTER, 'ISO code of a member')
    assert.equal(serve('germany'), WINTER, 'a member country value')
    assert.equal(serve('AT'), WINTER)
    assert.equal(serve('FR'), undefined, 'not a member')
    assert.equal(serve(), undefined, 'no market: the scope does not hold')
  },
)

await check(
  'MV9 (RL1, FUSE): the Release row lists bundles, launches and campaigns, undated first, then latest first; no tests',
  () => {
    // Fresh fixtures at the clock's start: earlier checks moved time on.
    const ent = menuReleases(releasesFor(E), '2026-12-10T12:00:00.000Z')
    assert.deepEqual(
      ent.map((r) => r.releaseId),
      ['rE9m3', 'rHalloween', 'rGermanLaunch', 'rWinterGifts'],
      'by start date, latest first: Oct 2027, Jan 2027, Nov 2026',
    )
    assert.ok(!ent.some((r) => r.type === 'experiment'))
    const winter = ent.find((r) => r.releaseId === 'rWinterGifts')!
    assert.equal(winter.kind, 'Campaign')
    assert.equal(winter.windowText, 'Live until 26 Dec')
    assert.equal(winter.tone, 'positive')
    assert.equal(ent.find((r) => r.releaseId === 'rHalloween')!.kind, 'Recurring campaign')
    const growth = menuReleases(releasesFor('growth'), lake.now('growth'))
    assert.deepEqual(
      growth.map((r) => r.releaseId),
      ['rSpringList', 'rGermanLaunch'],
    )
    assert.equal(growth[0].stateWords, 'Scheduled')
    assert.match(growth[0].windowText, /^Scheduled for 1 Feb 2027$/)
    assert.equal(growth[0].tone, 'primary')
  },
)

console.log(`\n${n} checks passed`)
