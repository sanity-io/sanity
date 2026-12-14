import * as stylex from '@stylexjs/stylex'
import {render, screen} from '@testing-library/react'
import {describe, expect, test} from 'vitest'

import {TabList} from '../../kit'
import {classesOf} from '../../kit/primitives/__tests__/testUtils'
import {Button} from '../button/Button'
import {Tab} from '../tab/Tab'

const x = stylex.create({
  noPadding: {paddingBlock: 0, paddingInline: 0},
  wide: {width: 321},
})

describe('xstyle on ui-components wrappers', () => {
  test('Button passes xstyle to the kit button, after its own padding', () => {
    render(<Button text="Open" xstyle={x.noPadding} />)

    const classes = Array.from(screen.getByRole('button', {name: 'Open'}).classList)
    expect(classes).toEqual(expect.arrayContaining(classesOf(x.noPadding)))
  })

  test('Tab passes xstyle to the kit tab', () => {
    render(
      <TabList>
        <Tab aria-controls="panel" id="tab" label="Tab" xstyle={x.wide} />
      </TabList>,
    )

    const classes = Array.from(screen.getByRole('tab', {name: 'Tab'}).classList)
    expect(classes).toEqual(expect.arrayContaining(classesOf(x.wide)))
  })
})
