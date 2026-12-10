import {describe, expect, test} from 'vitest'

import {BASE_TITLE} from '../baseline'
import {ROWS} from './registry'
import {
  changeCounts,
  effectiveChoice,
  findClashes,
  launcherLabel,
  parseSelection,
  pickedSetup,
  serializeSelection,
} from './selection'

const row = (id: string) => {
  const found = ROWS.find((r) => r.row === id)
  if (!found) throw new Error(`No row ${id}`)
  return found
}

describe('address', () => {
  test('round-trips through ?design= and ?projects=', () => {
    const selection = parseSelection('?design=cv-t2.1.d,cv-t2.3.a&projects=pe,lo', ROWS)
    expect(selection.choices).toEqual({'cv-t2.1': 'D', 'cv-t2.3': 'A'})
    expect(selection.projects).toEqual(['pe', 'lo'])
    expect(serializeSelection(selection)).toBe('?design=cv-t2.1.d,cv-t2.3.a&projects=pe,lo')
  })

  test('drops rows and letters it cannot name, so old links still open', () => {
    const selection = parseSelection('?design=c11.b,cv-t2.3.z,cv-t2.1.main,cv-t2.1.b', ROWS)
    expect(selection.choices).toEqual({'cv-t2.1': 'B'})
  })

  test('names the baseline as .baseline, and still reads the old .main', () => {
    expect(parseSelection('?design=cv-t2.1.baseline,cv-t2.3.main', ROWS).choices).toEqual({})
  })

  test('keeps other parameters', () => {
    const out = serializeSelection(parseSelection('?design=cv-t2.1.d', ROWS), '?perspective=drafts')
    expect(out).toBe('?perspective=drafts&design=cv-t2.1.d')
  })
})

describe('counts, clashes and the launcher', () => {
  const selection = parseSelection('?design=cv-t2.1.d,cv-t2.3.a', ROWS)

  test('counts rows that differ from Baseline per project', () => {
    expect(changeCounts(selection, ROWS)).toMatchObject({pe: 1, lo: 1, re: 0})
  })

  test('two projects on the document header is a clash', () => {
    const clashes = findClashes(selection, ROWS)
    expect(clashes.map((c) => [c.surface, c.projects])).toEqual([['document-header', ['pe', 'lo']]])
  })

  test('"Show one" puts the other project’s row back on Baseline', () => {
    const showLo = {...selection, clashes: {'document-header': 'lo' as const}}
    expect(effectiveChoice(showLo, ROWS, row('CV-T2.3'))).toBe('baseline')
    expect(effectiveChoice(showLo, ROWS, row('CV-T2.1'))).toBe('D')
  })

  test('a project switched off renders Baseline', () => {
    expect(effectiveChoice({...selection, projects: ['lo']}, ROWS, row('CV-T2.3'))).toBe('baseline')
  })

  test('launcher words', () => {
    expect(launcherLabel(parseSelection('', ROWS), ROWS).text).toBe(BASE_TITLE)
    expect(launcherLabel(parseSelection('?design=cv-t2.3.a', ROWS), ROWS).text).toBe(
      'Personalization · 1 change',
    )
    expect(launcherLabel(selection, ROWS).text).toBe('2 projects · 2 changes')
  })

  test('Picked holds only picked options; shipped ones are Baseline already', () => {
    expect(pickedSetup(ROWS).choices['cv-t4.3']).toBeUndefined()
  })
})
