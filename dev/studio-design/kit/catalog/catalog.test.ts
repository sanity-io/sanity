import {describe, expect, test} from 'vitest'

import {archiveLink, CATALOG, catalogCounts} from './catalog'

describe('the catalog', () => {
  test('keeps every option of the old studio, and every row starts with Today', () => {
    const counts = catalogCounts()
    expect(counts.rows).toBeGreaterThanOrEqual(33)
    expect(counts.options).toBeGreaterThanOrEqual(107)
    for (const row of CATALOG) expect(row.cards[0].key).toBe('today')
  })

  test('a live card names the registry row and letter it switches', () => {
    const c15 = CATALOG.find((row) => row.id === 'c15')
    const b = c15?.cards.find((card) => card.key === 'b')
    expect(b?.runs).toBe('live')
    expect(b?.live?.row.row).toBe('CV-T2.1')
    expect(b?.live?.letter).toBe('B')
  })

  test('an archive link sets one option on top of the old default setup', () => {
    const url = new URL(archiveLink('c3', 'a'))
    expect(url.searchParams.get('preset')).toBe('open-beta-locked')
    const parts = url.searchParams.get('design')?.split(',') ?? []
    expect(parts).toContain('c3.a')
    expect(parts).not.toContain('c3.g')
  })
})
