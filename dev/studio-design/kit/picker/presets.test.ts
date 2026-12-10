import {describe, expect, test} from 'vitest'

import {BASE_TITLE} from '../baseline'
import {ROWS} from '../options/registry'
import {pickedSetup, serializeSelection} from '../options/selection'
import {getSelection} from '../options/store'
import {
  activePreset,
  applyPreset,
  isModified,
  listPresets,
  savePresetAs,
  stepPreset,
} from './presets'

describe('presets', () => {
  test('the base (Open Beta Next) and Picked come first, shared', () => {
    const [baseline, picked] = listPresets()
    expect(baseline).toMatchObject({id: 'baseline', name: BASE_TITLE, mine: false})
    expect(picked).toMatchObject({id: 'picked', name: 'Picked', mine: false})
  })

  test('starts on Baseline, unmodified', () => {
    expect(activePreset().id).toBe('baseline')
    expect(isModified()).toBe(false)
  })

  test('applying Picked sets every row to its picked option', () => {
    applyPreset('picked')
    expect(activePreset().id).toBe('picked')
    expect(serializeSelection(getSelection())).toBe(serializeSelection(pickedSetup(ROWS)))
    expect(isModified()).toBe(false)
  })

  test('stepping wraps around the list', () => {
    applyPreset('baseline')
    stepPreset(-1)
    expect(activePreset().id).toBe(listPresets().at(-1)?.id)
    stepPreset(1)
    expect(activePreset().id).toBe('baseline')
  })

  test('the shared names cannot be saved over', () => {
    expect(savePresetAs('Picked')).toMatch(/taken/)
    expect(savePresetAs('  ')).toMatch(/name/)
  })
})
