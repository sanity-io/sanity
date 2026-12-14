import fs from 'node:fs'
import path from 'node:path'

import {type ShotRecord} from '../shots/capture'
import {readRunShotIds} from '../shots/runIndex'
import {
  checkConformance,
  type ConformanceResult,
  conformanceScore,
  mergeConformance,
  THEME_PROPERTIES,
} from '../theme/conformance'
import {indexTokens, loadThemeTokens} from '../theme/tokens'
import {readJson, round, writeJson} from '../util'
import {type Step} from './types'

function topMisses(result: ConformanceResult, limit = 8) {
  return Object.fromEntries(
    THEME_PROPERTIES.map((property) => [
      property,
      Object.entries(result[property].misses)
        .toSorted(([, a], [, b]) => b.count - a.count)
        .slice(0, limit)
        .map(([value, miss]) => ({value, ...miss})),
    ]),
  )
}

function propertyScores(result: ConformanceResult) {
  return Object.fromEntries(
    THEME_PROPERTIES.map((property) => {
      const {checked, matched} = result[property]
      return [property, {checked, matched, share: checked ? round(matched / checked, 3) : null}]
    }),
  )
}

/**
 * Checks the computed styles sampled in every shot against the resolved theme tokens: each
 * colour, font family, font size, radius and spacing value must equal some token of the scheme.
 */
export const themeStep: Step = async (context) => {
  if (!fs.existsSync(context.tokensPath)) {
    return {
      status: 'skipped',
      summary: {tokens: context.tokensPath},
      notes: [
        `no resolved theme tokens at ${context.tokensPath} (pass --tokens or $UI_EVAL_TOKENS)`,
      ],
    }
  }
  const shotsDir = path.join(context.outDir, 'shots')
  if (!fs.existsSync(shotsDir))
    throw new Error('no shots/ in the output folder: run the shots step first')
  const runIds = readRunShotIds(shotsDir)
  const tokens = loadThemeTokens(context.tokensPath)
  const indexes = {light: indexTokens(tokens, 'light'), dark: indexTokens(tokens, 'dark')}
  const records = fs
    .readdirSync(shotsDir)
    .filter((file) => file.endsWith('.json') && file !== 'index.json')
    .map((file) => readJson<ShotRecord>(path.join(shotsDir, file)))
    .filter((record) => record.status === 'ok' && (!runIds || runIds.has(record.id)))

  const bySurface = new Map<string, ConformanceResult[]>()
  const perShot: Record<string, number | null> = {}
  for (const record of records) {
    const result = checkConformance(record.styleSamples, indexes[record.scheme])
    perShot[record.id] = round(conformanceScore(result), 4) ?? null
    bySurface.set(record.surface, [...(bySurface.get(record.surface) ?? []), result])
  }
  const surfaces = Object.fromEntries(
    [...bySurface].map(([surface, results]) => {
      const merged = mergeConformance(results)
      return [
        surface,
        {score: round(conformanceScore(merged), 4), properties: propertyScores(merged)},
      ]
    }),
  )
  const overall = mergeConformance([...bySurface.values()].flat())
  const score = round(conformanceScore(overall), 4)
  writeJson(path.join(context.outDir, 'theme', 'conformance.json'), {
    tokens: context.tokensPath,
    accent: tokens.accent,
    score,
    properties: propertyScores(overall),
    topMisses: topMisses(overall),
    surfaces,
    perShot,
  })
  const weakest = Object.entries(surfaces)
    .toSorted(([, a], [, b]) => (a.score ?? 1) - (b.score ?? 1))
    .slice(0, 3)
  return {
    // An empty sample has no score; it must not read as full conformance in the rubric
    status: score === null ? 'failed' : 'ok',
    summary: {score, shots: records.length, properties: propertyScores(overall)},
    notes: [
      score === null
        ? `no style values sampled (${records.length} ok shots in this run): run the shots step first`
        : `${round(score * 100, 1)}% of sampled style values resolve to a theme token (${records.length} shots)`,
      ...THEME_PROPERTIES.map((property) => {
        const {checked, matched} = overall[property]
        return `${property}: ${matched}/${checked}`
      }),
      `weakest surfaces: ${weakest.map(([surface, value]) => `${surface} ${value.score}`).join(', ')}`,
    ],
  }
}
