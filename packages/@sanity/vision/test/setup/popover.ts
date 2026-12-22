// The polyfill implements the Popover API in jsdom. Three things it leaves to the browser, which
// the tests need, are covered here and nowhere else:
// - jsdom's own stylesheet hides `[popover]:not(:popover-open)`, a selector it never matches, so an
//   open popover stays `display: none` and cannot take focus. The polyfill marks open popovers with
//   a class, which this shows.
// - The polyfill ignores untrusted events, so a synthetic press never light-dismisses a popover.
// - Escape that a component stops from propagating never reaches the polyfill's listener on
//   `document`, while a browser closes the popover on it regardless.
// oxlint-disable-next-line no-unassigned-import -- the polyfill only installs itself
import '@oddbird/popover-polyfill'

const openStyles = document.createElement('style')
openStyles.textContent = '[popover].\\:popover-open { display: block !important; }'
document.head.append(openStyles)

const openAutoPopovers = () => [
  ...document.querySelectorAll<HTMLElement>('[popover=auto]:popover-open'),
]

document.addEventListener(
  'pointerdown',
  (event) => {
    if (event.isTrusted) return
    const target = event.target as Element
    for (const popover of openAutoPopovers().reverse()) {
      if (popover.contains(target)) break
      if (target.closest('[popovertarget]')?.getAttribute('popovertarget') === popover.id) break
      popover.hidePopover()
    }
  },
  true,
)

document.addEventListener(
  'keydown',
  (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    const open = openAutoPopovers()
    const topmost = open.at(-1)
    if (!topmost) return
    event.preventDefault()
    topmost.hidePopover()
  },
  true,
)
