import {BehaviorSubject} from 'rxjs'

import {type Registry} from '../types'

/** @internal */
export const createRegistry = <TItem>(): Registry<TItem> => {
  const items$ = new BehaviorSubject<readonly TItem[]>([])

  return {
    register: (item) => {
      items$.next([...items$.getValue(), item])
      return () => items$.next(items$.getValue().filter((candidate) => candidate !== item))
    },
    getAll: () => items$.getValue(),
    items$: items$.asObservable(),
  }
}
