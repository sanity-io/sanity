import {describe, expect, test} from 'vitest'

import {leastThrottled, PROFILES} from './throttle'

describe('leastThrottled', () => {
  const named = (name: keyof typeof PROFILES) => ({name, throttle: PROFILES[name]})

  test('picks the fastest network whatever the order', () => {
    expect(leastThrottled([named('slow-4g'), named('fast-4g')]).name).toBe('fast-4g')
    expect(leastThrottled([named('fast-4g'), named('slow-4g')]).name).toBe('fast-4g')
  })

  test('prefers no network emulation over any emulated network', () => {
    expect(leastThrottled([named('fast-4g'), named('none'), named('slow-4g')]).name).toBe('none')
  })

  test('breaks a network tie on the CPU slowdown', () => {
    const network = {downloadKbps: 9000, latencyMs: 60, uploadKbps: 1500}
    const picked = leastThrottled([
      {name: 'a', throttle: {cpuThrottle: 4, network}},
      {name: 'b', throttle: {cpuThrottle: 1, network}},
    ])
    expect(picked.name).toBe('b')
  })
})
