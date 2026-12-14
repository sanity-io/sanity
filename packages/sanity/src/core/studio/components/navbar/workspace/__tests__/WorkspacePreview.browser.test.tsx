import {configure} from '@chromatic-com/vitest'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'

import {WorkspacePreviewIcon} from '../WorkspacePreview'

const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

// Icons the way workspace configs supply them: none of these forwards a `className`, two nest the
// `svg` or `img` below inline elements (which leave the percentage sizes to the box), and the
// `svg`s carry a size of their own that the box has to override.
function SvgIgnoringProps() {
  return (
    <svg data-testid="icon" width="10" height="10" viewBox="0 0 10 10">
      <circle cx="5" cy="5" r="5" />
    </svg>
  )
}

function NestedSvg() {
  return (
    <span>
      <span>
        <svg data-testid="icon" width="10" height="10" viewBox="0 0 10 10">
          <circle cx="5" cy="5" r="5" />
        </svg>
      </span>
    </span>
  )
}

const NESTED_IMG = (
  <span>
    <img data-testid="icon" src={PIXEL} alt="" />
  </span>
)

const ICONS = [
  ['an svg component that ignores its props', SvgIgnoringProps],
  ['an svg nested in other elements', NestedSvg],
  ['an img nested in a span', NESTED_IMG],
] as const

function iconSize(container: HTMLElement) {
  const rect = container.querySelector('[data-testid="icon"]')?.getBoundingClientRect()
  return {height: rect?.height, width: rect?.width}
}

describe('WorkspacePreviewIcon', () => {
  for (const [name, icon] of ICONS) {
    test.each([
      ['small', 25],
      ['large', 41],
    ] as const)(`fills the %s box with ${name}`, async (size, px) => {
      configure({disableAutoSnapshot: true})

      const {container} = await render(<WorkspacePreviewIcon icon={icon} size={size} />)

      await expect.poll(() => iconSize(container)).toEqual({height: px, width: px})
    })
  }
})
