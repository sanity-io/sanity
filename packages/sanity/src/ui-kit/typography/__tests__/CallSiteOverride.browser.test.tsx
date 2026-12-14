import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {userEvent} from 'vitest/browser'

import {Button} from '../../controls/button/Button'
import {Card} from '../../layout/Card/Card'
import {KitProvider} from '../../theme'
import {Code} from '../Code/Code'
import {Heading} from '../Heading/Heading'
import {Link} from '../Link/Link'
import {Text} from '../Text/Text'
import {literalOverride, tokenOverride} from './callSiteOverride.css'

function colorOf(testId: string): string {
  const element = document.querySelector(`[data-testid="${testId}"]`)
  if (!element) throw new Error(`No element "${testId}"`)
  return getComputedStyle(element).color
}

const OVERRIDES = [
  {name: 'a literal colour', colorOverride: literalOverride},
  {name: 'a token', colorOverride: tokenOverride},
] as const

describe('a call site `&&` color override', () => {
  it.each(
    OVERRIDES.flatMap((override) =>
      (['light', 'dark'] as const).map((scheme) => ({...override, scheme})),
    ),
  )(
    'of $name beats the color the kit sets on Link, Text and Button in the $scheme scheme',
    async ({colorOverride, scheme}) => {
      await render(
        <KitProvider scheme={scheme}>
          <Card padding={3}>
            <span className={colorOverride} data-testid="reference">
              reference
            </span>
            <Link className={colorOverride} data-testid="link" href="#">
              Link
            </Link>
            <Link data-testid="link-default" href="#">
              Link
            </Link>
            <Text as="div" className={colorOverride} data-testid="text" trim>
              Text
            </Text>
            <Text as="div" data-testid="text-default" trim>
              Text
            </Text>
            <Text as="div" muted data-testid="text-muted" trim>
              Muted text
            </Text>
            <Text as="div" className={colorOverride} data-testid="text-muted-override" muted trim>
              Muted text
            </Text>
            <Text as="div" trim>
              <Link className={colorOverride} data-testid="link-in-text" href="#">
                Link in Text
              </Link>
            </Text>
            <Heading as="h2">
              <Link className={colorOverride} data-testid="link-in-heading" href="#">
                Link in Heading
              </Link>
            </Heading>
            <Code>
              <Link className={colorOverride} data-testid="link-in-code" href="#">
                Link in Code
              </Link>
            </Code>
            <Button className={colorOverride} data-testid="button" text="Button" />
            <Button
              className={colorOverride}
              data-testid="button-primary"
              text="Primary"
              tone="primary"
            />
            <Button className={colorOverride} data-testid="button-selected" selected text="Sel" />
          </Card>
        </KitProvider>,
      )

      const expected = colorOf('reference')
      expect(colorOf('link-default')).not.toBe(expected)
      expect(colorOf('text-default')).not.toBe(expected)

      for (const testId of [
        'link',
        'text',
        'text-muted-override',
        'link-in-text',
        'link-in-heading',
        'link-in-code',
        'button',
        'button-primary',
        'button-selected',
      ]) {
        expect(colorOf(testId), testId).toBe(expected)
      }
    },
  )

  it.each(OVERRIDES)('of $name still wins on a hovered Button', async ({colorOverride}) => {
    await render(
      <KitProvider scheme="light">
        <Card padding={3}>
          <span className={colorOverride} data-testid="reference">
            reference
          </span>
          <Button className={colorOverride} data-testid="button" text="Button" />
        </Card>
      </KitProvider>,
    )
    const expected = colorOf('reference')
    const button = document.querySelector<HTMLElement>('[data-testid="button"]')!
    await userEvent.hover(button)
    expect(colorOf('button')).toBe(expected)
    await userEvent.unhover(button)
  })
})
