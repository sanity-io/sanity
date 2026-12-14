import {vi} from 'vitest'

// The studio kit shows its popups with the UI SDK, which calls `showPopover()` and reads
// `scrollIntoView`; jsdom implements neither. Open parts carry `data-open`, so this shows them
// (the user-agent stylesheet keeps every `[popover]` at `display: none`), and nothing inside an
// open dialog, menu or popover could be focused or typed into without it.
const openStyles = document.createElement('style')
openStyles.textContent = '[popover][data-open] { display: block; }'
document.head.append(openStyles)

Element.prototype.scrollIntoView ??= () => {}

// The kit reads media queries (the color scheme, breakpoints), which jsdom does not implement
if (typeof window.matchMedia !== 'function') {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false,
  }))
}
