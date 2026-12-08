import {describe, expect, test} from 'vitest'

import {defineRow} from '../options/define'
import {audienceSetup} from '../options/selection'
import {type Plan} from './plan'
import {reaches, type Rollout, rolloutLabel, type Stage, validateRollout} from './stages'

const FIGMA = 'https://www.figma.com/design/x'

describe('validateRollout', () => {
  test('no stage, a target and no history is valid', () => {
    expect(validateRollout({target: {stage: 'open-beta'}, history: []}, false)).toEqual([])
  })

  test('a promotion: history oldest first, stage is the last entry, target after it', () => {
    const rollout: Rollout = {
      stage: 'closed-beta',
      target: {stage: 'ga', when: '2027-03-12'},
      history: [
        {stage: 'internal', date: '2026-11-01'},
        {stage: 'closed-beta', date: '2026-12-01'},
      ],
    }
    expect(validateRollout(rollout, false)).toEqual([])
  })

  test('skipping stages is fine; moving back needs a note', () => {
    const back: Rollout = {
      stage: 'opt-in',
      history: [
        {stage: 'open-beta', date: '2026-11-01'},
        {stage: 'opt-in', date: '2026-11-20'},
      ],
    }
    expect(validateRollout(back, false)).toEqual([
      'moving back from Open beta to Opt-in needs a note',
    ])
    back.history[1].note = 'Too many support tickets; back to opt-in while we fix the empty state.'
    expect(validateRollout(back, false)).toEqual([])
  })

  test('GA needs Shipped, dates must be in order, the target must be ahead', () => {
    expect(
      validateRollout({stage: 'ga', history: [{stage: 'ga', date: '2027-03-12'}]}, false),
    ).toEqual(['GA needs design status Shipped'])
    expect(
      validateRollout(
        {
          stage: 'open-beta',
          target: {stage: 'closed-beta'},
          history: [
            {stage: 'internal', date: '2026-12-01'},
            {stage: 'open-beta', date: '2026-11-01'},
          ],
        },
        false,
      ),
    ).toEqual([
      'history is not oldest first (2026-11-01 after 2026-12-01)',
      'target Closed beta is not after the current stage Open beta',
    ])
  })

  test('unknown stages are named', () => {
    // As a file would hold it: parsed data is not type-checked, which is why the check exists.
    const bad: Rollout = JSON.parse(
      '{"stage":"beta","history":[{"stage":"beta","date":"2026-12-01"}]}',
    )
    expect(validateRollout(bad, false)[0]).toBe('unknown stage "beta"')
  })
})

describe('audiences', () => {
  const row = defineRow({
    row: 'CV-T9.1',
    project: 'pe',
    track: 'CV-T7',
    title: 'Test',
    surfaces: ['navbar'],
    baseline: {summary: 'Today'},
    options: [
      {
        letter: 'A',
        title: 'In closed beta',
        summary: '',
        status: 'picked',
        seams: [],
        links: {figma: FIGMA},
      },
      {
        letter: 'B',
        title: 'Internal only',
        summary: '',
        status: 'exploring',
        seams: [],
        links: {figma: FIGMA},
      },
    ],
  })

  const plan: Plan = {
    milestones: {},
    options: {
      'CV-T9.1/A': {stage: 'closed-beta', history: [{stage: 'closed-beta', date: '2026-12-01'}]},
      'CV-T9.1/B': {stage: 'internal', history: [{stage: 'internal', date: '2026-12-01'}]},
    },
  }
  const see = (stage: Stage) => audienceSetup([row], stage, undefined, plan).choices

  test('each audience sees the most advanced option that reaches it, else Baseline', () => {
    expect(see('internal')).toEqual({'cv-t9.1': 'A'})
    expect(see('closed-beta')).toEqual({'cv-t9.1': 'A'})
    expect(see('open-beta')).toEqual({})
    expect(see('ga')).toEqual({})
  })

  test('reaches and the chip words', () => {
    expect(reaches(undefined, 'internal')).toBe(false)
    expect(reaches({stage: 'open-beta', history: []}, 'closed-beta')).toBe(true)
    expect(rolloutLabel({target: {stage: 'open-beta'}, history: []})).toBe('→ Open beta')
    expect(
      rolloutLabel({
        stage: 'open-beta',
        target: {stage: 'ga', when: '2027-03-12'},
        history: [],
      }),
    ).toBe('Open beta → GA · 12 Mar 2027')
  })
})
