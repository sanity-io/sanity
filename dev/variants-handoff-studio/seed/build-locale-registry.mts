// Builds the locale registry: every locale the Unicode CLDR has data for, with the metadata the `locale` dimension
// kind needs (DIMENSION-TYPES-SPEC L1–L5). Kim, 10 Dec 2026, for Faheem: "a list of the locales that cover every
// locale in the world ... the only possible values" for the locale dimension.
//
// Source: the ICU + CLDR data built into Node (process.versions.icu / .cldr). Nothing is downloaded. A locale is in the
// registry when ICU resolves it to itself (an unknown region falls back: `de-XX` resolves to `de`), so the list is
// exactly CLDR's locales, not a hand-made one.
//
// CLDR supplemental data (Faheem's OK, 10 Dec): pass the unpacked official `cldr-core` package of the SAME CLDR version
// as Node (48.0.0 for Node's CLDR 48.0) with --cldr <dir>. It adds the fallback exceptions (parentLocales: en-AT →
// en-150 → en-001) and speakers per territory (territoryInfo). The package itself is not committed; only this output.
//
// Run from dev/variants-handoff-studio:
//   node seed/build-locale-registry.mts --cldr <path to cldr-core/package>  →  data/locale-registry.json, market-registry.json
// Deterministic for one ICU/CLDR version: re-running with the same Node gives the same file.

import {readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'

const cldrDir = process.argv.includes('--cldr') ? process.argv[process.argv.indexOf('--cldr') + 1] : undefined
const supplemental = <T,>(file: string): T | undefined =>
  cldrDir ? JSON.parse(readFileSync(join(cldrDir, 'supplemental', file), 'utf8')).supplemental : undefined
const cldrVersion = cldrDir ? JSON.parse(readFileSync(join(cldrDir, 'package.json'), 'utf8')).version : null
if (cldrVersion && !String(process.versions.cldr).startsWith(String(cldrVersion).split('.')[0]))
  throw new Error(`cldr-core ${cldrVersion} does not match Node's CLDR ${process.versions.cldr}`)
const parentLocales =
  supplemental<{parentLocales: {parentLocale: Record<string, string>}}>('parentLocales.json')?.parentLocales.parentLocale ?? {}
type TerritoryLanguage = {_populationPercent?: string; _officialStatus?: string}
const territoryInfo =
  supplemental<{territoryInfo: Record<string, {_population?: string; languagePopulation?: Record<string, TerritoryLanguage>}>}>(
    'territoryInfo.json',
  )?.territoryInfo ?? {}

const A = 'abcdefghijklmnopqrstuvwxyz'
const en = (type: Intl.DisplayNamesType) => new Intl.DisplayNames(['en'], {type, fallback: 'none'})
const enLanguage = en('language')
const enRegion = en('region')
const enScript = en('script')

/** The locale ICU actually uses for a tag: the tag itself when CLDR has it, else a fallback. */
const resolved = (tag: string) => {
  try {
    return new Intl.DateTimeFormat(tag).resolvedOptions().locale
  } catch {
    return undefined
  }
}
const known = (tag: string) => resolved(tag) === tag

// 1 · languages: every 2- and 3-letter code with an English name and its own CLDR data.
const languages: string[] = []
for (const a of A)
  for (const b of A) {
    const two = a + b
    if (enLanguage.of(two) && known(two)) languages.push(two)
    for (const c of A) {
      const three = two + c
      if (enLanguage.of(three) && known(three)) languages.push(three)
    }
  }

// 2 · regions: ISO 3166 two-letter codes and UN M.49 areas (001 World, 150 Europe, 419 Latin America) with a name.
const regions: string[] = []
for (const a of A) for (const b of A) if (enRegion.of((a + b).toUpperCase())) regions.push((a + b).toUpperCase())
for (let n = 1; n < 1000; n++) {
  const code = String(n).padStart(3, '0')
  if (enRegion.of(code)) regions.push(code)
}

// 3 · scripts: every ISO 15924 code with an English name. Step 4 keeps only the language-script pairs CLDR has.
const scripts: string[] = []
for (const a of A)
  for (const b of A)
    for (const c of A)
      for (const d of A) {
        const s = a.toUpperCase() + b + c + d
        if (enScript.of(s)) scripts.push(s)
      }

// 4 · candidates: language, language-region, language-script, language-script-region. Keep what CLDR resolves to itself.
const tags = new Set<string>()
for (const lang of languages) {
  tags.add(lang)
  for (const r of regions) if (known(`${lang}-${r}`)) tags.add(`${lang}-${r}`)
  for (const s of scripts) {
    if (!known(`${lang}-${s}`)) continue
    tags.add(`${lang}-${s}`)
    for (const r of regions) if (known(`${lang}-${s}-${r}`)) tags.add(`${lang}-${s}-${r}`)
  }
}

// 5 · metadata per locale.
type Kind = 'language' | 'regional' | 'script' | 'script-regional' | 'macro-region'
const isArea = (r?: string) => r !== undefined && /^\d{3}$/.test(r)
const textInfo = (l: Intl.Locale) =>
  (l as unknown as {getTextInfo?: () => {direction: string}; textInfo?: {direction: string}}).getTextInfo?.() ??
  (l as unknown as {textInfo?: {direction: string}}).textInfo
const weekInfo = (l: Intl.Locale) =>
  (l as unknown as {getWeekInfo?: () => {firstDay: number; weekend: number[]; minimalDays: number}}).getWeekInfo?.()

const DAYS = ['', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

// Aliases: CLDR keeps some locales under two tags (zh-TW and zh-Hant-TW, sr-RS and sr-Cyrl-RS). They are one locale:
// group by the full (maximized) form plus the region, keep the shortest tag as the id, list the others as aliases.
const groups = new Map<string, string[]>()
for (const tag of tags) {
  // Same full form AND the same region (or none): `de` and `de-DE` share a full form but are different locales.
  const loc = new Intl.Locale(tag)
  const key = `${loc.maximize().toString()}|${loc.region ?? ''}`
  groups.set(key, [...(groups.get(key) ?? []), tag])
}
const aliasesOf = new Map<string, string[]>()
const canonical: string[] = []
for (const group of groups.values()) {
  const [id, ...rest] = group.sort((a, b) => a.length - b.length || a.localeCompare(b))
  canonical.push(id)
  aliasesOf.set(id, rest)
}

/** parentLocales is keyed by CLDR's tag; an id that is the short alias of it (zh-MO for zh-Hant-MO) looks it up too. */
const aliasParent = (t: string) => {
  for (const a of aliasesOf.get(t) ?? []) if (parentLocales[a]) return parentLocales[a]
  return undefined
}

const entries = canonical.sort().map((tag) => {
  const loc = new Intl.Locale(tag)
  const max = loc.maximize()
  const min = loc.minimize()
  const native = (type: Intl.DisplayNamesType, code: string) => {
    try {
      return new Intl.DisplayNames([tag], {type, fallback: 'none'}).of(code) ?? null
    } catch {
      return null
    }
  }
  const kind: Kind = loc.script
    ? loc.region
      ? 'script-regional'
      : 'script'
    : loc.region
      ? isArea(loc.region)
        ? 'macro-region'
        : 'regional'
      : 'language'
  // CLDR truncation fallback: drop the last subtag (de-AT → de, sr-Latn-RS → sr-Latn). CLDR's parentLocales
  // exceptions (en-AT → en-150 → en-001, es-AR → es-419, pt-AO → pt-PT) are not exposed by Intl: see the README gap.
  const parentOf = (t: string): string | null => {
    const fromCldr = parentLocales[t] ?? aliasParent(t)
    if (fromCldr) return fromCldr === 'root' || fromCldr === 'und' ? null : fromCldr
    const p = t.split('-')
    return p.length > 1 ? p.slice(0, -1).join('-') : null
  }
  const parent = parentOf(tag)
  // The whole CLDR chain, for information. L1 stores ONE fallback per locale (Faheem, 10 Dec): `parent` suggests it.
  const chain: string[] = []
  for (let p = parent; p && chain.length < 6; p = parentOf(p)) chain.push(p)
  const week = weekInfo(loc)
  const nf = new Intl.NumberFormat(tag).resolvedOptions()
  const dtf = new Intl.DateTimeFormat(tag, {hour: 'numeric'}).resolvedOptions()
  return {
    id: tag,
    aliases: aliasesOf.get(tag) ?? [],
    language: loc.language,
    script: loc.script ?? null,
    region: loc.region ?? null,
    kind,
    names: {
      en: new Intl.DisplayNames(['en'], {type: 'language'}).of(tag) ?? tag,
      native: native('language', tag),
      languageEn: enLanguage.of(loc.language) ?? null,
      regionEn: loc.region ? (enRegion.of(loc.region) ?? null) : null,
      scriptEn: max.script ? (enScript.of(max.script) ?? null) : null,
    },
    likely: {script: max.script ?? null, region: max.region ?? null, tag: max.toString()},
    minimal: min.toString(),
    parent,
    chain,
    direction: textInfo(loc)?.direction ?? null,
    numberingSystem: nf.numberingSystem,
    calendar: new Intl.DateTimeFormat(tag).resolvedOptions().calendar,
    hourCycle: dtf.hourCycle ?? null,
    week: week ? {firstDay: DAYS[week.firstDay], weekend: week.weekend.map((d) => DAYS[d])} : null,
    plurals: new Intl.PluralRules(tag).resolvedOptions().pluralCategories,
  }
})

const out = {
  source: {
    icu: process.versions.icu,
    cldr: process.versions.cldr,
    unicode: process.versions.unicode,
    node: process.version,
    cldrCore: cldrVersion,
  },
  generated: 'seed/build-locale-registry.mts',
  counts: {
    locales: entries.length,
    languages: entries.filter((e) => e.kind === 'language').length,
    byKind: Object.fromEntries(
      [...new Set(entries.map((e) => e.kind))].sort().map((k) => [k, entries.filter((e) => e.kind === k).length]),
    ),
    regionsCovered: new Set(entries.map((e) => e.region).filter((r) => r && !/^\d{3}$/.test(r))).size,
    rtl: entries.filter((e) => e.direction === 'rtl').length,
  },
  locales: entries,
}
// The repo formatter expands the JSON on commit; the content is what matters.
const {locales, ...head} = out
const body = JSON.stringify(head, null, 1).replace(/\n}$/, ',\n "locales": [\n')
writeFileSync(
  new URL('../data/locale-registry.json', import.meta.url),
  body + locales.map((l) => '  ' + JSON.stringify(l)).join(',\n') + '\n ]\n}\n',
)
console.log(JSON.stringify(out.counts))

// 6 · markets: every current, inhabited ISO 3166-1 territory that has at least one CLDR locale. A market is where you
// sell (D4); its values are countries. Groups of countries ("Nordics", "DACH") are a project's own market values,
// built from these codes, not defaults.
// CLDR 48 made `no` the Norwegian locale while likely subtags still name `nb`. The one language alias that matters here.
const LANGUAGE_ALIAS: Record<string, string> = {nb: 'no'}
const minimalOf = (tag: string) => {
  const m = new Intl.Locale(tag)
  // Prefer the short public form (de-CH, zh-TW): the registry id when it exists, else the minimized tag.
  const short = `${LANGUAGE_ALIAS[m.language] ?? m.language}-${m.region}`
  return byId.has(short) ? short : m.minimize().toString()
}
const byId = new Map(entries.map((e) => [e.id, e]))
const flagOf = (iso: string) => String.fromCodePoint(...[...iso].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
const markets = regions
  .filter((r) => /^[A-Z]{2}$/.test(r))
  .filter((r) => entries.some((e) => e.region === r))
  .map((iso) => {
    const likely = new Intl.Locale(`und-${iso}`).maximize()
    const inTerritory = entries.filter(
      (e) => e.region === iso && (e.kind === 'regional' || e.kind === 'script-regional'),
    )
    // Speakers from CLDR territoryInfo: share of the population and official status, per language.
    const info = territoryInfo[iso]?.languagePopulation ?? {}
    const speakers = (e: (typeof entries)[number]) => {
      // CLDR keys some languages by script (zh_Hant in TW, sr_Latn in ME): try that first, with the likely script.
      const lang = info[`${e.language}_${e.script ?? e.likely.script ?? ''}`] ?? info[e.language] ?? info[Object.keys(LANGUAGE_ALIAS).find((k) => LANGUAGE_ALIAS[k] === e.language) ?? '']
      return {percent: lang?._populationPercent ? Number(lang._populationPercent) : 0, official: lang?._officialStatus ?? null}
    }
    const languages = inTerritory
      .map((e) => ({locale: e.id, ...speakers(e)}))
      .sort((a, b) => b.percent - a.percent || a.locale.localeCompare(b.locale))
    // Usual = official (any status) or spoken by at least 10%. Without territoryInfo: every locale CLDR has there.
    const usual = cldrDir
      ? languages.filter((l) => l.official || l.percent >= 10).map((l) => l.locale)
      : languages.map((l) => l.locale)
    const primary = minimalOf(likely.toString())
    return {
      id: `mkt-${iso.toLowerCase()}`,
      code: iso,
      title: enRegion.of(iso) ?? iso,
      // CLDR's most likely language for the territory: the default locale a new market suggests.
      primaryLocale: usual.includes(primary) ? primary : (usual[0] ?? languages[0]?.locale ?? null),
      // Official or spoken by 10%+ (CLDR territoryInfo). The L2 warning reads this.
      usualLocales: usual,
      ...(cldrDir ? {population: Number(territoryInfo[iso]?._population ?? 0), languages} : {}),
      flag: flagOf(iso),
    }
  })
const mout = {
  source: out.source,
  generated: 'seed/build-locale-registry.mts',
  counts: {markets: markets.length, multiLocale: markets.filter((m) => m.usualLocales.length > 1).length},
  markets,
}
writeFileSync(new URL('../data/market-registry.json', import.meta.url), JSON.stringify(mout, null, 1) + '\n')
console.log(JSON.stringify(mout.counts))
