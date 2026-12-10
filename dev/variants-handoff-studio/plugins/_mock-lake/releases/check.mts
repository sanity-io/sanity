// Checks the releases contract and mock in Node, no studio needed: node plugins/_mock-lake/releases/check.mts
// Each check is one rule from RELEASE-OBJECT-MODEL.md or a 10–12 Nov decision. Exits non-zero on the first failure.
/* oxlint-disable no-console -- a CLI script: it reports each check on stdout */
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

// The studio imports without extensions (bundler resolution). Node needs `.ts`, so add it for this folder only.
registerHooks({
  resolve(specifier: string, context: unknown, next: (s: string, c: unknown) => unknown) {
    if (specifier.startsWith('./') && !/\.[cm]?[tj]s$/.test(specifier)) return next(`${specifier}.ts`, context)
    return next(specifier, context)
  },
})

const {armsLocked, ambientConditions, campaignWindows, isLocaleLaunch, isReleaseError, joinedAfterSchedule, plainSentence, servedLane, testEndDate, transitionsFor} = await import('./contract.ts')
const {definitionsFor, indexFor} = await import('./fixtures.ts')
const lake = await import('./mockLake.ts')
const {surfacesFor} = await import('./surfaces.ts')

let n = 0
const check = (name: string, fn: () => void) => {
  fn()
  n++
  console.log(`✓ ${name}`)
}

for (const ws of ['growth', 'enterprise'] as const) lake.reset(ws)
const E = 'enterprise' as const
const G = 'growth' as const

check('fixtures: every member and criteria value points at a lane that exists', () => {
  for (const ws of [G, E]) {
    const index = indexFor(ws)
    for (const r of lake.listReleases(ws))
      for (const m of [...r.membership.explicit, ...(r.membership.frozen ?? [])])
        assert.ok(index.some((e) => e.group === m.group && e.lane === m.lane), `${ws} ${r._id}: ${m.group}/${m.lane}`)
  }
})

check('D2: a test’s end date comes from its release, read only', () => {
  const blurb = lake.getRelease(E, 'rBlurbTest')!
  assert.deepEqual(testEndDate(blurb), {at: '2027-01-04T00:00:00.000Z', source: 'armed', readOnly: true})
  assert.equal(testEndDate(lake.getRelease(E, 'rWinterGifts')!), undefined)
})

check('X2: a live test’s arms are locked', () => {
  assert.equal(armsLocked(lake.getRelease(E, 'rBlurbTest')!), true)
  const err = lake.dispatch(E, {type: 'sanity.action.release.edit', releaseId: 'rBlurbTest', patch: {experiment: {provider: 'vercel-flags', testKey: 'blurb', arms: ['exp-blurb-a'], winnerRule: 'manual'}}})
  assert.equal(err?.code, 'armsLocked')
})

check('P3: campaign windows are read from releases', () => {
  const w = campaignWindows(lake.listReleases(E), 'winter-gifts')
  assert.equal(w[0].start, '2026-12-01T00:00:00.000Z')
  assert.equal(w[0].end, '2026-12-26T23:59:00.000Z')
})

check('serving: a live campaign is ambient; the composed address wins by specificity', () => {
  const rs = lake.listReleases(E)
  assert.deepEqual(ambientConditions(rs), {campaign: 'winter-gifts'})
  const args = {group: 'book-lighthouse', releases: rs, index: indexFor(E), definitions: definitionsFor(E)}
  assert.equal(servedLane({...args, request: {}}).lane, 'cmp-winter-gifts')
  assert.equal(servedLane({...args, request: {audience: 'loyal-customers'}}).lane, 'cmp-winter-gifts--aud-loyal')
  assert.equal(servedLane({...args, group: 'book-rail', request: {}}).lane, 'default') // its Winter gifts version is not published
})

check('why: a non-campaign lane never names a live release (a live test must not explain a locale version)', () => {
  const args = {releases: lake.listReleases(E), index: indexFor(E), definitions: definitionsFor(E)}
  const de = servedLane({...args, group: 'book-salt', request: {locale: 'de-DE'}})
  assert.equal(de.lane, 'default') // its de-DE version is a draft, so nothing published matches
  const gb = servedLane({...args, group: 'book-salt', request: {locale: 'en-GB'}})
  assert.equal(gb.lane, 'loc-en-gb')
  assert.doesNotMatch(gb.why, /is live/)
  assert.match(gb.why, /locale: en-GB/)
  const students = servedLane({...args, group: 'book-winterhold', request: {audience: 'students'}})
  assert.equal(students.lane, 'cmp-winter-gifts') // same specificity as Students; the campaign's priority (60) beats the audience's (20)
  assert.match(students.why, /"Winter gifts" is live/)
})

check('flip never writes Default; ending returns to Default as it is now', () => {
  assert.equal(lake.dispatch(E, {type: 'sanity.action.release.end', releaseId: 'rWinterGifts'}), undefined)
  assert.equal(lake.getRelease(E, 'rWinterGifts')!.state, 'ended')
  assert.deepEqual(ambientConditions(lake.listReleases(E)), {})
  assert.equal(servedLane({group: 'book-lighthouse', request: {}, releases: lake.listReleases(E), index: indexFor(E), definitions: definitionsFor(E)}).lane, 'default')
})

check('no Paused state: pause = end, then run again', () => {
  assert.ok(!transitionsFor(lake.getRelease(E, 'rWinterGifts')!).some((t) => /pause/i.test(t.label)))
  assert.equal(lake.dispatch(E, {type: 'sanity.action.release.runAgain', releaseId: 'rWinterGifts', intendedStartAt: '2026-12-12T00:00:00.000Z', intendedEndAt: '2026-12-26T23:59:00.000Z'}), undefined)
  assert.equal(lake.getRelease(E, 'rWinterGifts')!.state, 'armed')
})

check('membership frozen at schedule; later matches show as joined after scheduling', () => {
  const r = lake.getRelease(E, 'rWinterGifts')!
  assert.deepEqual(joinedAfterSchedule(r, indexFor(E)).map((m) => m.group), ['book-rail'])
})

check('clock: timers move armed → live → ended; experiments then await a winner', () => {
  lake.setNow(E, '2026-12-13T00:00:00.000Z')
  assert.equal(lake.getRelease(E, 'rWinterGifts')!.state, 'live')
  lake.setNow(E, '2027-01-05T00:00:00.000Z')
  assert.equal(lake.getRelease(E, 'rWinterGifts')!.state, 'ended')
  assert.equal(lake.getRelease(E, 'rBlurbTest')!.state, 'ended')
  assert.equal(lake.dispatch(E, {type: 'sanity.action.release.pickWinner', releaseId: 'rBlurbTest', arm: 'exp-nope'})?.code, 'notAnArm')
  assert.equal(lake.dispatch(E, {type: 'sanity.action.release.pickWinner', releaseId: 'rBlurbTest', arm: 'exp-blurb-b'}), undefined)
  assert.equal(lake.getRelease(E, 'rBlurbTest')!.state, 'settled')
})

check('locale launch: reads as one, and the gate names the failing translation', () => {
  const r = lake.getRelease(G, 'rGermanLaunch')!
  assert.equal(isLocaleLaunch(r, indexFor(G)), true)
  assert.match(plainSentence(r, indexFor(G), definitionsFor(G)), /Publish 4 language versions together/)
  const err = lake.dispatch(G, {type: 'sanity.action.release.schedule', releaseId: 'rGermanLaunch'})
  assert.equal(err?.code, 'gatesBlock')
  if (err?.code === 'gatesBlock') assert.deepEqual(err.failing[0].failing.map((m) => m.group), ['book-field-guide'])
})

check('I7 and campaigns: a campaign needs an end to schedule; an end before the start is refused', () => {
  assert.equal(lake.dispatch(E, {type: 'sanity.action.release.schedule', releaseId: 'rLoyalEarly'})?.code, 'windowInvalid')
  assert.equal(lake.dispatch(E, {type: 'sanity.action.release.edit', releaseId: 'rLoyalEarly', patch: {intendedEndAt: '2027-11-01T00:00:00.000Z'}})?.code, 'windowInvalid')
})

check('I6: two live flips on the same lane are refused', () => {
  const create = lake.dispatch(E, {type: 'sanity.action.release.create', releaseId: 'rDup', metadata: {title: 'Duplicate', releaseKind: 'campaign', behaviour: 'flip', owner: {kind: 'team', id: 'm', name: 'Marketing'}, intendedStartAt: '2027-10-05T00:00:00.000Z', intendedEndAt: '2027-10-06T00:00:00.000Z', gates: []}, criteria: {dimension: {campaign: 'halloween'}}})
  assert.equal(create, undefined)
  const err = lake.dispatch(E, {type: 'sanity.action.release.schedule', releaseId: 'rDup'})
  assert.equal(err?.code, 'doubleLive')
})

check('legacy releases list beside new ones and never get flip or end', () => {
  const legacy = lake.getRelease(G, 'rE9m3')!
  assert.ok(transitionsFor(legacy).every((t) => t.status === 'today'))
  assert.equal(lake.dispatch(G, {type: 'sanity.action.release.end', releaseId: 'rE9m3'})?.code, 'legacyRelease')
})

check('recurring: Halloween re-arms a year later when it ends', () => {
  lake.setNow(G, '2027-11-01T00:00:00.000Z')
  const h = lake.getRelease(G, 'rHalloween')!
  assert.equal(h.state, 'armed')
  assert.equal(h.startAt, '2028-10-01T00:00:00.000Z')
})

check('every surface line has a status; tests get end and pick-winner', () => {
  lake.reset(E)
  const lines = surfacesFor(lake.getRelease(E, 'rBlurbTest')!)
  assert.ok(lines.every((l) => l.status))
  assert.ok(lines.some((l) => l.code.includes('pickWinner')))
})

assert.equal(isReleaseError({code: 'x'}), true)
console.log(`\n${n} checks passed`)
