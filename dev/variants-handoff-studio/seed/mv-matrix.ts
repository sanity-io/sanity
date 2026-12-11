// MV-D · the multi-variant dataset story for the tooling studio, as data (Kim, 10 Dec 2026).
//
// One source for three readers, so they cannot drift:
//  - the reseed of tooling-enterprise / tooling-growth (seed/seed-mv.mts, after Faheem's go on the deletion list),
//  - the Releases mock fixtures (plugins/_mock-lake/releases/fixtures.ts, Neelix switches them after M1),
//  - the review pathway J8 (docs/initiatives/variants-tooling/DATASET-STORY.md is written from the same rows).
//
// Model (MULTI-VARIANT-PLAN.md): a definition holds ONE attribute. A version references a SET of definitions.
//
// How a set lives in Content Lake TODAY (test write, 10 Dec, logged): the Lake keeps one variant per document. It
// rejects `_system.variant._dimensions` ("not allowed in ref") and a 2nd `_system.variants[]` entry ("at most one
// variant"). So a set of 2+ definitions is seeded as ONE carrier definition whose conditions are the set's attributes,
// id `set-<keyOf(ids)>`. The document pane sees a normal single-variant version. Tools decompose the carrier back into
// its one-attribute definitions (versionDefinitions in shell/).
//
// Dependency-free on purpose: the seed (node) and the studio (browser) both import it.

// FUSE, option B (Faheem, 11 Dec; spec v0.5, Seven's contract 0fb2fafe27): campaign is no longer a dimension an editor
// picks. A Campaign release (recurring or not) owns ONE hidden definition, `cmp-<slug>` (dimension `campaign`), and
// points at every lane whose set includes it. Those lanes publish like any variant; the resolver serves them only while
// a schedule row of the release is live. The release itself holds no content.
export type Dimension = 'locale' | 'market' | 'audience' | 'experiment' | 'campaign'
export type Plan = 'enterprise' | 'growth'

export interface MatrixDefinition {
  /** Short id, as in the mock (`loc-de-de`). The Lake id is `_.variants.<id>`. */
  id: string
  title: string
  dimension: Dimension
  value: string
  /** Ranking after specificity: a set's priority is the MAX of its definitions (MULTI-VARIANT-PLAN, open question 1). */
  priority: number
  /** Locales only: the locale a reader falls back to before the source (de-AT → de-DE). */
  fallback?: string
  /** Workspaces whose dataset holds this definition. */
  plans: Plan[]
  /** Not in the Lake yet (mock only until the MV-D reseed writes it). Same meaning as the mock contract's mockOnly. */
  mockOnly?: boolean
  /** Markets only: the country's ISO 3166-1 code (spec v0.4 M3: a reader arrives with a country code). */
  iso?: string
  /** Market groups only (spec v0.4 M2b): the member countries' ISO codes. A group is its own value, e.g. 'dach'. */
  members?: string[]
  /** Campaign definitions only: owned by a release, never in a menu (stored as metadata.hidden). */
  hidden?: true
}

/**
 * The hidden campaign definitions (option B), one per campaign release; the value is the release's metadata.slug.
 * Kept out of `definitionsFor` on purpose: the Releases mock makes its own (fixtures.ts, CAMPAIGN_DEFINITIONS) with the
 * contract's `hidden` flag. The seed and the carrier titles read them from here. Enterprise only.
 */
export const CAMPAIGN_DEFINITIONS: MatrixDefinition[] = [
  {
    id: 'cmp-winter-gifts',
    title: 'Winter gifts',
    dimension: 'campaign',
    value: 'winter-gifts',
    priority: 60,
    plans: ['enterprise'],
    hidden: true,
  },
  {
    id: 'cmp-black-friday',
    title: 'Black Friday 2026',
    dimension: 'campaign',
    value: 'black-friday',
    priority: 60,
    plans: ['enterprise'],
    hidden: true,
  },
  {
    id: 'cmp-halloween',
    title: 'Halloween',
    dimension: 'campaign',
    value: 'halloween',
    priority: 60,
    plans: ['enterprise'],
    hidden: true,
  },
]

/** Source locale of every book. Not a definition: the base document is the source. */
export const SOURCE_LOCALE = 'en-US'

export const DEFINITIONS: MatrixDefinition[] = [
  // Locales (Localization). Priority 100 on every locale: locales never compete with each other inside one set (MV1).
  {
    id: 'loc-en-gb',
    title: 'en-GB',
    dimension: 'locale',
    value: 'en-GB',
    priority: 100,
    plans: ['enterprise', 'growth'],
  },
  {
    id: 'loc-de-de',
    title: 'de-DE',
    dimension: 'locale',
    value: 'de-DE',
    priority: 100,
    plans: ['enterprise', 'growth'],
  },
  {
    id: 'loc-de-at',
    title: 'de-AT',
    dimension: 'locale',
    value: 'de-AT',
    priority: 100,
    fallback: 'loc-de-de',
    plans: ['enterprise', 'growth'],
  },
  {
    id: 'loc-fr-fr',
    title: 'fr-FR',
    dimension: 'locale',
    value: 'fr-FR',
    priority: 100,
    plans: ['enterprise', 'growth'],
  },
  {
    id: 'loc-da-dk',
    title: 'da-DK',
    dimension: 'locale',
    value: 'da-DK',
    priority: 100,
    plans: ['enterprise', 'growth'],
  },
  // Markets (D4: a market is where you sell, a locale is the language you read). Enterprise only.
  {
    id: 'mkt-germany',
    title: 'Germany',
    dimension: 'market',
    value: 'germany',
    iso: 'DE',
    priority: 90,
    plans: ['enterprise'],
  },
  {
    id: 'mkt-austria',
    title: 'Austria',
    dimension: 'market',
    value: 'austria',
    iso: 'AT',
    priority: 90,
    plans: ['enterprise'],
  },
  {
    id: 'mkt-france',
    title: 'France',
    dimension: 'market',
    value: 'france',
    iso: 'FR',
    priority: 90,
    plans: ['enterprise'],
  },
  {
    id: 'mkt-united-kingdom',
    title: 'United Kingdom',
    dimension: 'market',
    value: 'united-kingdom',
    iso: 'GB',
    priority: 90,
    plans: ['enterprise'],
  },
  // A market group (spec v0.4 M2b): its own value with member countries. Narrowest market is a tiebreak after
  // specificity (M4, Faheem 10 Dec): Germany beats DACH only when the sets are equally specific.
  {
    id: 'mkt-dach',
    title: 'DACH',
    dimension: 'market',
    value: 'dach',
    members: ['AT', 'CH', 'DE'],
    priority: 90,
    plans: ['enterprise'],
  },
  // Test arms (experiment dimension).
  {
    id: 'exp-blurb-a',
    title: 'Blurb test · A',
    dimension: 'experiment',
    value: 'blurb-a',
    priority: 50,
    plans: ['enterprise'],
  },
  {
    id: 'exp-blurb-b',
    title: 'Blurb test · B',
    dimension: 'experiment',
    value: 'blurb-b',
    priority: 50,
    plans: ['enterprise'],
  },
  // Audiences (Personalization). Equal priority on purpose: ties between audiences are decided by the lane key (C11).
  {
    id: 'aud-loyal-customers',
    title: 'Loyal customers',
    dimension: 'audience',
    value: 'loyal-customers',
    priority: 20,
    plans: ['enterprise'],
  },
  {
    id: 'aud-members',
    title: 'Members',
    dimension: 'audience',
    value: 'members',
    priority: 20,
    plans: ['enterprise'],
  },
  {
    id: 'aud-students',
    title: 'Students',
    dimension: 'audience',
    value: 'students',
    priority: 20,
    plans: ['enterprise'],
  },
  {
    id: 'aud-first-time-visitors',
    title: 'First-time visitors',
    dimension: 'audience',
    value: 'first-time-visitors',
    priority: 20,
    plans: ['enterprise'],
  },
  // Kept from the copied review data: Personalization's lists use them, and their versions are single-attribute already.
  {
    id: 'aud-lapsed-customers',
    title: 'Lapsed customers',
    dimension: 'audience',
    value: 'lapsed-customers',
    priority: 20,
    plans: ['enterprise'],
  },
  {
    id: 'aud-returning-visitors',
    title: 'Returning visitors',
    dimension: 'audience',
    value: 'returning-visitors',
    priority: 20,
    plans: ['enterprise'],
  },
  {
    id: 'aud-nordic-region',
    title: 'Nordic region',
    dimension: 'audience',
    value: 'nordic-region',
    priority: 20,
    plans: ['enterprise'],
  },
]

/**
 * The ONE version key, shared by the mock and the Lake: sorted ids joined with `__`. A document id takes no `+`, so
 * `__` lets the Lake carrier id be `set-` + this key (Seven's ask, 10 Dec; contract.ts keyOf switches to match).
 * Opaque: never split it, read `definitions` instead.
 */
export const KEY_SEPARATOR = '__'
export const keyOf = (ids: readonly string[]): string => [...ids].sort().join(KEY_SEPARATOR)

/**
 * The Lake definition a version references: the one definition itself, or the set's carrier (2+ definitions).
 * Carrier id = `set-` + keyOf(ids). A variant id takes letters, digits, `_` and `-`: Content Lake refused `set.` (10 Dec).
 * Tools never parse it: versionDefinitions (shell/versions.ts) splits a carrier by its conditions.
 */
export const carrierName = (ids: readonly string[]): string => `set-${keyOf(ids)}`
export const lakeVariantId = (ids: readonly string[]): string =>
  ids.length === 1 ? `_.variants.${ids[0]}` : `_.variants.${carrierName(ids)}`

/** Core's typed definitions (metadata.type, 90b1107c84): a one-attribute definition's type is its dimension. */
export type DefinitionType = Dimension | 'set'
/** A carrier spans dimensions, so its type is 'set': it never appears in one dimension's menu. */
export const SET_TYPE = 'set' as const

export type VersionState =
  /** Published. `release` = also a member of that release: a live or scheduled flip serves published versions. */
  | {kind: 'published'; release?: string}
  | {kind: 'draft'}
  /** In a release, never published. The release id is shared with the Releases mock. */
  | {kind: 'release'; release: string}

export interface MatrixVersion {
  book: string
  /** One-attribute definition ids. Order does not matter: keyOf sorts. */
  set: string[]
  state: VersionState
  /** Fields that differ from the base document, so the version reads as its set. */
  content?: Partial<Record<'title' | 'subtitle' | 'blurb' | 'promo' | 'cta', string>>
  /** Mock validation state (contract LaneEntry.validation). Default 'ok'. */
  validation?: 'ok' | 'warning' | 'error'
  /** Edited before the base's latest edit, so Out of date lists it (C8). The seed writes the version first. */
  stale?: boolean
}

export interface MatrixCase {
  id: string
  title: string
  /** Why the set exists, in the shop's words. */
  why: string
  plan: Plan
  versions: MatrixVersion[]
  /** false = for checks only (MV1 to MV4), never seeded. */
  seed: boolean
  /** Which tool view should show it and what a reviewer should see there (review pathway J8). */
  observe: Array<{view: string; expect: string}>
}

const pub = {kind: 'published'} as const
const draft = {kind: 'draft'} as const
const inRelease = (release: string): VersionState => ({kind: 'release', release})
/** A campaign lane (option B): the set includes the release's hidden `cmp-<slug>` definition. It publishes. */
const WINTER_GIFTS = 'cmp-winter-gifts'

export const CASES: MatrixCase[] = [
  {
    id: 'C1',
    title: 'One book, three German versions',
    why: 'The German edition sells to everyone; loyal customers get a members price line; the Winter gifts campaign has its own German lane with a gift-wrap line.',
    plan: 'enterprise',
    seed: true,
    versions: [
      {
        book: 'book-cartographer',
        set: ['loc-de-de'],
        state: pub,
        content: {title: 'Der stille Kartograf', cta: 'In den Warenkorb'},
      },
      {
        book: 'book-cartographer',
        set: ['loc-de-de', 'aud-loyal-customers'],
        state: pub,
        content: {title: 'Der stille Kartograf', promo: 'Für Stammkunden: 10 % Rabatt.'},
      },
      {
        book: 'book-cartographer',
        // The Winter gifts lane (MV5 in check.mts reads this copy): the de-DE edition with the gift-wrap line.
        set: ['loc-de-de', WINTER_GIFTS],
        state: pub,
        content: {title: 'Der stille Kartograf', promo: 'Kostenlose Geschenkverpackung bis 24.12.'},
      },
    ],
    observe: [
      {
        view: 'Localization › Translation coverage',
        expect: 'The Quiet Cartographer counts once toward de-DE (Published), not three times.',
      },
      {
        view: 'Localization › Preview a locale (de-DE)',
        expect: 'A reader with no audience sees the plain de-DE version.',
      },
      {
        view: 'Personalization › What an audience sees (Loyal customers, de-DE)',
        expect: 'de-DE + Loyal customers is served: 2 definitions beat 1.',
      },
      {
        view: 'Releases › Winter gifts',
        expect:
          'The Quiet Cartographer is listed as a lane of Winter gifts with one badge, de-DE. The lane is published; it is served only while a row is live.',
      },
    ],
  },
  {
    id: 'C2',
    title: 'A live campaign meets a published set',
    why: 'A loyal customer reads German while Winter gifts is live. Published de-DE + Loyal customers matches, and so does the de-DE lane of Winter gifts.',
    plan: 'enterprise',
    seed: true,
    versions: [], // Uses the C1 versions.
    observe: [
      {
        view: 'Personalization › What an audience sees (Loyal customers, de-DE, Winter gifts live)',
        expect:
          'The Winter gifts copy is served: a live campaign wins in its scope (F2), before specificity. The why line names Winter gifts. Before the fuse the lane key decided this tie.',
      },
      {
        view: 'Localization › Translation coverage',
        expect:
          'The Quiet Cartographer is Published in de-DE: the plain version counts. The Winter gifts lane adds nothing (L5: only in a set).',
      },
    ],
  },
  {
    id: 'C3',
    title: 'Market and locale are different things (D4)',
    why: 'Germany and Austria both read German, but prices and shipping differ. Austria has no de-AT text of its own for this book.',
    plan: 'enterprise',
    seed: true,
    versions: [
      {
        book: 'book-field-guide',
        set: ['mkt-germany', 'loc-de-de'],
        state: pub,
        content: {
          title: 'Ein Feldführer für die kleinen Stunden',
          promo: 'Versandkostenfrei ab 30 €.',
        },
      },
      {
        book: 'book-field-guide',
        set: ['mkt-austria', 'loc-de-de'],
        state: pub,
        content: {
          title: 'Ein Feldführer für die kleinen Stunden',
          promo: 'Versand nach Österreich: 4,90 €.',
        },
      },
    ],
    observe: [
      {
        view: 'Localization › Locales and fallbacks',
        expect: 'Germany and Austria are not listed: they are markets, not locales.',
      },
      {
        view: 'Localization › Translation coverage',
        expect: 'A Field Guide counts once toward de-DE, although no version is de-DE alone.',
      },
      {
        view: 'Localization › Preview a locale (de-DE)',
        expect:
          'A reader with no market sees the source (en-US): a market version is never served without its market.',
      },
    ],
  },
  {
    id: 'C4',
    title: 'A composed version whose locale parent is missing',
    why: 'The student offer was translated to French first; the plain French edition is not written yet.',
    plan: 'enterprise',
    seed: true,
    versions: [
      {
        book: 'book-gardener',
        set: ['loc-fr-fr', 'aud-students'],
        state: draft,
        content: {title: 'Lettres à un jeune jardinier', promo: 'Étudiants : -15 %.'},
      },
    ],
    observe: [
      {
        view: 'Localization › Translation coverage',
        expect:
          'Letters to a Young Gardener is Missing in fr-FR, and Needs attention says fr-FR exists only for Students.',
      },
      {
        view: 'Localization › Preview a locale (fr-FR)',
        expect: 'A reader with no audience sees the source.',
      },
      {
        view: 'Personalization › Needs attention',
        expect: 'Students in fr-FR has no fr-FR version to fall back to.',
      },
    ],
  },
  {
    id: 'C5',
    title: 'An audience version on a fallback locale',
    why: 'Austrian loyal customers get a local thank-you line; everyone else in Austria reads the German edition.',
    plan: 'enterprise',
    seed: true,
    versions: [
      {
        book: 'book-lighthouse',
        set: ['loc-de-de'],
        state: pub,
        content: {title: 'Der Almanach des Leuchtturmwärters'},
      },
      {
        book: 'book-lighthouse',
        set: ['loc-de-at', 'aud-loyal-customers'],
        state: pub,
        content: {
          title: 'Der Almanach des Leuchtturmwärters',
          promo: 'Danke für Ihre Treue, liebe Stammkundschaft.',
        },
      },
    ],
    observe: [
      {
        view: 'Localization › Preview a locale (de-AT)',
        expect:
          "The Lighthouse Keeper's Almanac comes from the fallback de-DE for a reader with no audience.",
      },
      {
        view: 'Personalization › What an audience sees (Loyal customers, de-AT)',
        expect: 'de-AT + Loyal customers is served.',
      },
      {
        view: 'Localization › Translation coverage',
        expect:
          'de-DE counts the book once. de-AT does not: an audience-only de-AT version is not coverage (spec L5), so de-AT shows Missing with a Needs attention item.',
      },
    ],
  },
  {
    id: 'C6',
    title: 'Early access: a composed campaign lane',
    why: 'Winter gifts opens a week early for loyal customers. Its early access row (audience Loyal customers) serves the de-DE + Loyal lane of the campaign.',
    plan: 'enterprise',
    seed: true,
    versions: [
      {book: 'book-salt', set: ['loc-de-de'], state: pub, content: {title: 'Salz & Glut'}},
      {
        book: 'book-salt',
        set: ['aud-loyal-customers', 'loc-de-de', WINTER_GIFTS],
        state: pub,
        content: {
          title: 'Salz & Glut',
          promo: 'Für Stammkunden schon heute: Geschenkverpackung gratis.',
        },
      },
    ],
    observe: [
      {
        view: 'Personalization › What an audience sees (Loyal customers, de-DE, early access row live)',
        expect:
          'During the early access row (24 Nov to 1 Dec) the de-DE + Loyal lane is served to loyal German readers; other readers get the plain de-DE.',
      },
      {
        view: 'Releases › Winter gifts',
        expect:
          'Two schedule rows (Early access for loyal customers, Everyone). Salt & Ember is a lane with two badges: de-DE and Loyal customers.',
      },
      {
        view: 'Localization › Translation coverage',
        expect:
          'Salt & Ember counts once toward de-DE (the plain version). The campaign lane is not coverage (L5).',
      },
    ],
  },
  {
    id: 'C7',
    title: 'A test arm in two locales',
    why: 'The blurb test runs in Germany and France. Arm B has no French text yet.',
    plan: 'enterprise',
    seed: true,
    versions: [
      {
        book: 'book-harvest',
        set: ['loc-de-de'],
        state: pub,
        content: {title: 'Erntemond-Kochbuch'},
      },
      {
        book: 'book-harvest',
        set: ['loc-fr-fr'],
        state: pub,
        content: {title: 'Le livre de cuisine de la lune des moissons'},
      },
      {
        book: 'book-harvest',
        set: ['exp-blurb-a', 'loc-de-de'],
        state: pub,
        content: {
          title: 'Erntemond-Kochbuch',
          blurb: 'Rezepte aus den Fjorddörfern, Saison für Saison.',
        },
      },
      {
        book: 'book-harvest',
        set: ['exp-blurb-a', 'loc-fr-fr'],
        state: pub,
        content: {
          title: 'Le livre de cuisine de la lune des moissons',
          blurb: 'Des recettes des villages des fjords, saison après saison.',
        },
      },
      {
        book: 'book-harvest',
        set: ['exp-blurb-b', 'loc-de-de'],
        state: pub,
        content: {title: 'Erntemond-Kochbuch', blurb: 'Kochen wie an der norwegischen Westküste.'},
      },
    ],
    observe: [
      {
        view: 'Personalization › Tests (Blurb test)',
        expect: 'Arm A covers de-DE and fr-FR; arm B covers de-DE only, flagged.',
      },
      {
        view: 'Localization › Translation coverage',
        expect: 'Harvest Moon counts once in de-DE and once in fr-FR (5 versions, 2 counts).',
      },
    ],
  },
  {
    id: 'C8',
    title: 'A stale translation under a composed version (Winterhold demo)',
    why: 'Winterhold’s English blurb changed today. The German edition and the German loyal-customer line were written before that.',
    plan: 'enterprise',
    seed: true,
    versions: [
      {book: 'book-winterhold', set: ['loc-de-de'], state: pub, stale: true}, // Exists today (Winterfeste). Kept as it is.
      {
        book: 'book-winterhold',
        set: ['loc-de-de', 'aud-loyal-customers'],
        state: pub,
        stale: true,
        content: {title: 'Winterfeste', promo: 'Für Stammkunden: signierte Ausgabe.'},
      },
    ],
    observe: [
      {
        view: 'Localization › Out of date',
        expect:
          'Two Winterhold rows: de-DE and de-DE + Loyal customers, both behind since today. The demo row stays first.',
      },
    ],
  },
  {
    id: 'C9',
    title: 'An unpublished composed version inside a release, next to a published one',
    why: 'Tidewater is live in French, and Winter gifts has a French lane with a gift-wrap line. The German launch release adds the German edition and a members line, neither published yet.',
    plan: 'enterprise',
    seed: true,
    versions: [
      {book: 'book-tidewater', set: ['loc-fr-fr'], state: pub, content: {title: 'Marée haute'}},
      {
        book: 'book-tidewater',
        set: ['loc-fr-fr', WINTER_GIFTS],
        state: pub,
        content: {title: 'Marée haute', promo: 'Emballage cadeau offert.'},
      },
      {
        book: 'book-tidewater',
        set: ['loc-de-de'],
        state: inRelease('rGermanLaunch'),
        content: {title: 'Gezeiten'},
      },
      {
        book: 'book-tidewater',
        set: ['loc-de-de', 'aud-members'],
        state: inRelease('rGermanLaunch'),
        content: {title: 'Gezeiten', promo: 'Für Mitglieder: Lieferung am Erscheinungstag.'},
      },
    ],
    observe: [
      {
        view: 'Localization › Translation coverage',
        expect:
          'Tidewater is Published in fr-FR and In release in de-DE (counted once each). The German launch counts: it is a Bundle, and a Bundle becomes the Default. The Winter gifts lane does not (L5).',
      },
      {
        view: 'Releases › German launch',
        expect: 'Tidewater has two member rows: de-DE, and de-DE + Members, both Unpublished.',
      },
      {
        view: 'Releases › Winter gifts',
        expect:
          'Tidewater is a lane with one badge, fr-FR. The German launch (a Bundle) holds versions; the campaign only points at its lanes.',
      },
    ],
  },
  {
    id: 'C10',
    title: 'An invalid set and a warned pair (checks only, never seeded)',
    why: 'Two locales in one set are invalid (MV1). A market with a locale it does not usually read is allowed with a warning (DIMENSION-TYPES-SPEC L2).',
    plan: 'enterprise',
    seed: false,
    versions: [
      {book: 'book-glass', set: ['loc-de-de', 'loc-fr-fr'], state: draft}, // MV1: two values in one dimension.
      {book: 'book-glass', set: ['mkt-france', 'loc-de-de'], state: draft}, // L2: allowed, warns: de-DE is not a usual locale of France.
    ],
    observe: [
      {
        view: 'Checks (_mock-lake/releases check)',
        expect:
          'MV1 fails the first set. The second passes with an L2 warning: "de-DE is not a usual language for France".',
      },
    ],
  },
  {
    id: 'C11',
    title: 'Equal audiences on one book',
    why: 'A reader can be both a loyal customer and a member; both versions have priority 20.',
    plan: 'enterprise',
    seed: true,
    versions: [
      {
        book: 'book-glass',
        set: ['aud-loyal-customers'],
        state: pub,
        content: {promo: 'Loyal customers: free bookmark.'},
      },
      {
        book: 'book-glass',
        set: ['aud-members'],
        state: pub,
        content: {promo: 'Members: early delivery.'},
      },
    ],
    observe: [
      {
        view: 'Personalization › What an audience sees (Loyal customers + Members)',
        expect:
          'Specificity 1 each, priority 20 each: the lane key decides (aud-loyal-customers). The why line says so.',
      },
    ],
  },
  {
    id: 'C12',
    title: 'A market group beside a country (narrowest market as a tiebreak)',
    why: 'The German edition has a DACH-wide shipping line, a Germany line from C3, and a DACH line for loyal customers.',
    plan: 'enterprise',
    seed: true,
    versions: [
      {
        book: 'book-field-guide',
        set: ['mkt-dach', 'loc-de-de'],
        state: pub,
        content: {
          title: 'Ein Feldführer für die kleinen Stunden',
          promo: 'Versand in Deutschland, Österreich und der Schweiz.',
        },
      },
      {
        book: 'book-field-guide',
        set: ['mkt-dach', 'loc-de-de', 'aud-loyal-customers'],
        state: pub,
        content: {
          title: 'Ein Feldführer für die kleinen Stunden',
          promo: 'Für Stammkunden in DACH: Lesezeichen gratis.',
        },
      },
    ],
    observe: [
      {
        view: 'Personalization › What an audience sees (de-DE, a reader in Germany)',
        expect:
          'Germany + de-DE (C3) beats DACH + de-DE: equally specific, and Germany is the narrower market. The why line says "It is in a narrower market (Germany, not DACH)."',
      },
      {
        view: 'Personalization › What an audience sees (Loyal customers, de-DE, a reader in Germany)',
        expect:
          'DACH + de-DE + Loyal customers beats Germany + de-DE: more specific (3 against 2). Specificity comes first.',
      },
      {
        view: 'Personalization › What an audience sees (de-DE, a reader in Switzerland)',
        expect:
          'DACH + de-DE is served: Switzerland is a member of DACH and has no country version.',
      },
      {
        view: 'Localization › Translation coverage',
        expect: 'A Field Guide still counts once toward de-DE (a market set is coverage, L5).',
      },
    ],
  },
  {
    id: 'G1',
    title: 'Growth: locales only, and over the limit',
    why: 'Growth has 5 locales and no other dimension, so no sets exist. /growth-base shares the dataset with a 3-locale limit.',
    plan: 'growth',
    seed: false, // tooling-growth stays as reseeded on 10 Dec (SEED-RESULT.md). The matrix asserts its invariants.
    versions: [],
    observe: [
      {
        view: 'Localization › Translation coverage (/growth)',
        expect: '5 locales, no carrier definitions, nothing composed.',
      },
      {
        view: 'Localization › Translation coverage (/growth-base)',
        expect: '5 of 3: 2 locales hidden (oldest kept), upsell.',
      },
      {
        view: 'Localization › Out of date (/growth)',
        expect: 'Enterprise upsell: sync is not on Growth (D13).',
      },
    ],
  },
]

/** The carrier definitions the seed writes: one per distinct set of 2+ definitions in seeded cases. */
export function carrierDefinitions(plan: Plan = 'enterprise'): Array<{
  /** Lake variant name, without `_.variants.`. */
  id: string
  definitions: string[]
  title: string
  type: typeof SET_TYPE
  conditions: Record<string, string>
  priority: number
}> {
  const sets = new Map<string, string[]>()
  for (const c of CASES) {
    if (!c.seed || c.plan !== plan) continue
    for (const v of c.versions) if (v.set.length > 1) sets.set(keyOf(v.set), [...v.set].sort())
  }
  const byId = new Map([...DEFINITIONS, ...CAMPAIGN_DEFINITIONS].map((d) => [d.id, d]))
  // Title order follows the dimensions a reader names first: locale, market, campaign, experiment, audience.
  const order: Dimension[] = ['locale', 'market', 'campaign', 'experiment', 'audience']
  return [...sets.values()].map((ids) => {
    const defs = ids.map((id) => {
      const d = byId.get(id)
      if (!d) throw new Error(`mv-matrix: no definition ${id}`)
      return d
    })
    const sorted = [...defs].sort((a, b) => order.indexOf(a.dimension) - order.indexOf(b.dimension))
    return {
      id: carrierName(ids),
      definitions: ids,
      title: sorted.map((d) => d.title).join(' · '),
      type: SET_TYPE,
      conditions: Object.fromEntries(defs.map((d) => [d.dimension, d.value])),
      priority: Math.max(...defs.map((d) => d.priority)),
    }
  })
}

/** Every seeded version, flattened. */
export const seededVersions = (plan: Plan = 'enterprise'): Array<MatrixVersion & {case: string}> =>
  CASES.filter((c) => c.seed && c.plan === plan).flatMap((c) =>
    c.versions.map((v) => ({...v, case: c.id})),
  )

/** Definitions a workspace's dataset (and mock) holds. de-AT is mock-only on Enterprise until the reseed. */
// Every definition is in the Lake since the MV-D reseed (e67352f08a), so none is mock only. mkt-dach waits for the next run.
export const definitionsFor = (plan: Plan): MatrixDefinition[] =>
  DEFINITIONS.filter((d) => d.plans.includes(plan))

/** A version in the mock contract's terms: hasPublished / hasDraft / release, from the matrix state. */
export function laneStateOf(v: MatrixVersion): {
  hasPublished: boolean
  hasDraft: boolean
  release?: string
  validation: 'ok' | 'warning' | 'error'
} {
  const validation = v.validation ?? 'ok'
  if (v.state.kind === 'published')
    return {
      hasPublished: true,
      hasDraft: false,
      validation,
      ...(v.state.release ? {release: v.state.release} : {}),
    }
  if (v.state.kind === 'draft') return {hasPublished: false, hasDraft: true, validation}
  return {hasPublished: false, hasDraft: false, release: v.state.release, validation}
}
