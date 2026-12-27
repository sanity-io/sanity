import {BehaviorSubject, of, Subject} from 'rxjs'
import {describe, expect, it} from 'vitest'

import {props} from './props'

describe('props', () => {
  it('resolves static and observable keys with wait: true', () => {
    const dynamic$ = new BehaviorSubject('v1')
    const emissions: Record<string, unknown>[] = []

    const sub = of<Record<string, unknown>>({
      staticKey: 'hello',
      count: 42,
      dynamic: dynamic$,
    })
      .pipe(props({wait: true}))
      .subscribe((value) => emissions.push(value))

    expect(emissions).toEqual([{staticKey: 'hello', count: 42, dynamic: 'v1'}])

    dynamic$.next('v2')
    expect(emissions).toEqual([
      {staticKey: 'hello', count: 42, dynamic: 'v1'},
      {staticKey: 'hello', count: 42, dynamic: 'v2'},
    ])

    sub.unsubscribe()
  })

  it('emits once when all keys are static', () => {
    const emissions: Record<string, unknown>[] = []
    const sub = of({a: 1, b: 2})
      .pipe(props({wait: true}))
      .subscribe((value) => emissions.push(value))

    expect(emissions).toEqual([{a: 1, b: 2}])
    sub.unsubscribe()
  })

  it('completes without emitting for an empty object', () => {
    const emissions: Record<string, unknown>[] = []
    let completed = false
    const sub = of({})
      .pipe(props({wait: true}))
      .subscribe({
        next: (value) => emissions.push(value),
        complete: () => {
          completed = true
        },
      })

    expect(emissions).toEqual([])
    expect(completed).toBe(true)
    sub.unsubscribe()
  })

  it('waits for all observable keys when wait: true and emits incrementally when wait: false', () => {
    const first$ = new Subject<string>()
    const second$ = new Subject<string>()

    const waitEmissions: Record<string, unknown>[] = []
    const subWait = of({staticKey: 'ok', first: first$, second: second$})
      .pipe(props({wait: true}))
      .subscribe((value) => waitEmissions.push(value))

    const incrementalEmissions: Record<string, unknown>[] = []
    const subInc = of({staticKey: 'ok', first: first$, second: second$})
      .pipe(props({wait: false}))
      .subscribe((value) => incrementalEmissions.push(value))

    expect(waitEmissions).toEqual([])
    expect(incrementalEmissions).toEqual([{staticKey: 'ok'}])

    first$.next('a')
    expect(waitEmissions).toEqual([])
    expect(incrementalEmissions).toEqual([{staticKey: 'ok'}, {staticKey: 'ok', first: 'a'}])

    second$.next('b')
    expect(waitEmissions).toEqual([{staticKey: 'ok', first: 'a', second: 'b'}])
    expect(incrementalEmissions).toEqual([
      {staticKey: 'ok'},
      {staticKey: 'ok', first: 'a'},
      {staticKey: 'ok', first: 'a', second: 'b'},
    ])

    subWait.unsubscribe()
    subInc.unsubscribe()
  })

  it('handles objects with many static keys and few observable keys', () => {
    const input: Record<string, unknown> = {}
    for (let i = 0; i < 5000; i++) {
      input[String(i)] = i
    }
    input['0'] = of('resolved-0')

    const emissions: Record<string, unknown>[] = []
    const sub = of(input)
      .pipe(props({wait: true}))
      .subscribe((value) => emissions.push(value))

    expect(emissions).toHaveLength(1)
    expect(emissions[0]['0']).toBe('resolved-0')
    expect(emissions[0]['4999']).toBe(4999)
    sub.unsubscribe()
  })
})
