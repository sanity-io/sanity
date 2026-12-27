import {
  combineLatest,
  EMPTY,
  from as observableFrom,
  isObservable,
  Observable,
  of as observableOf,
} from 'rxjs'
import {map, mergeAll, scan, startWith, switchMap} from 'rxjs/operators'

import {keysOf} from './keysOf'

type Props<K extends keyof any, T> = {
  [P in K]: T | Observable<T>
}

export function props<K extends keyof any, T>(options: {wait?: boolean} = {}) {
  return (source: Observable<Props<K, T>>) => {
    return new Observable<Props<K, T>>((observer) => source.subscribe(observer)).pipe(
      switchMap((object) => {
        const keys = keysOf(object)
        if (keys.length === 0) {
          return EMPTY
        }

        const staticBase: Record<keyof any, unknown> = {}
        let hasStaticKeys = false
        const observableEntries: Observable<readonly [keyof any, unknown]>[] = []

        for (let i = 0; i < keys.length; i++) {
          const key = keys[i]
          const value = object[key]
          if (isObservable(value)) {
            observableEntries.push(observableFrom(value).pipe(map((val) => [key, val] as const)))
          } else {
            staticBase[key] = value
            hasStaticKeys = true
          }
        }

        if (observableEntries.length === 0) {
          return observableOf({...staticBase} as Props<K, T>)
        }

        if (options.wait) {
          return combineLatest(observableEntries).pipe(
            map((pairs) => {
              const result: Record<keyof any, unknown> = {...staticBase}
              for (let i = 0; i < pairs.length; i++) {
                const [key, value] = pairs[i]
                result[key] = value
              }
              return result as Props<K, T>
            }),
          )
        }

        const stream$: Observable<Record<keyof any, unknown>> = observableFrom(
          observableEntries,
        ).pipe(
          mergeAll(),
          scan((acc, [key, value]) => ({...acc, [key]: value}), {...staticBase} as Record<
            keyof any,
            unknown
          >),
        )

        return (
          hasStaticKeys
            ? stream$.pipe(startWith<Record<keyof any, unknown>>({...staticBase}))
            : stream$
        ) as Observable<Props<K, T>>
      }),
    )
  }
}
