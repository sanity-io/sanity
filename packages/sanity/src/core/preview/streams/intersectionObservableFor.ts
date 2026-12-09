import {Observable, Subject} from 'rxjs'
import {filter, map, mergeMap} from 'rxjs/operators'

const ROOT_MARGIN_PX = 150

type IntersectionEvent = {isIntersecting: boolean}

const intersectionObserverEntriesSubject = new Subject<IntersectionObserverEntry>()

/**
 * Created on first use rather than at import, so the module can be evaluated where there is no
 * `IntersectionObserver` (the CLI loads the `sanity` package in Node).
 */
let intersectionObserver: IntersectionObserver | undefined

function getIntersectionObserver(): IntersectionObserver {
  intersectionObserver ??= new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        intersectionObserverEntriesSubject.next(entry)
      })
    },
    {
      threshold: 0,
      rootMargin: `${ROOT_MARGIN_PX}px`,
    },
  )
  return intersectionObserver
}

export function intersectionObservableFor(element: Element): Observable<IntersectionEvent> {
  return new Observable<void>((observer) => {
    const io = getIntersectionObserver()
    io.observe(element)
    observer.next()
    return () => io.unobserve(element)
  }).pipe(
    mergeMap(() => intersectionObserverEntriesSubject.asObservable()),
    filter((entry: IntersectionObserverEntry) => entry.target === element),
    map((ev) => ({
      isIntersecting: ev.isIntersecting,
    })),
  )
}
