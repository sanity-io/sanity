import {token} from '#styled-system/tokens'

import {render} from '@testing-library/react'
import {type ReactElement} from 'react'
import {describe, expect, test} from 'vitest'

import {Autocomplete} from '../../autocomplete/Autocomplete'
import {Button, IconButton, TextArea, TextInput} from '../../controls'
import {Badge, Breadcrumbs, Icon, Skeleton} from '../../display'
import {LayerProvider} from '../../layer'
import {Box, Card, Container, Flex, Grid, HStack, Inline, Stack, VStack} from '../../layout'
import {Menu, MenuItem} from '../../menu'
import {Popover, Tooltip} from '../../overlays'
import {Tab, TabList, TabPanel} from '../../tabs'
import {Hotkeys, KBD} from '../../typography'
import * as space from '../space.css'
import {spaceVars} from '../spaceTokens'

/** The custom property each class of the space props reads */
function classVars(): Map<string, string> {
  const map = new Map<string, string>()
  const exports: Record<string, readonly string[]> = Object.fromEntries(Object.entries(space))
  for (const [name, classes] of Object.entries(exports)) {
    if (name.endsWith('Vars')) continue
    const vars = exports[`${name}Vars`]
    classes.forEach((className, index) => {
      for (const single of className.split(' ')) map.set(single, vars[index])
    })
  }
  return map
}

const CLASS_VARS = classVars()

function Plus() {
  return (
    <svg data-sanity-icon="add" height="1em" viewBox="0 0 25 25" width="1em">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

/** Every element that has a class of the space props also has the custom property it reads. */
function expectEverySpaceClassToHaveItsVar(root: ParentNode) {
  let checked = 0
  for (const element of root.querySelectorAll<HTMLElement>('[class]')) {
    for (const className of element.className.split(' ')) {
      const property = CLASS_VARS.get(className)
      if (!property) continue
      checked += 1
      expect(
        element.style.getPropertyValue(property),
        `<${element.tagName.toLowerCase()} data-ui="${element.getAttribute('data-ui')}"> has ${className} but not ${property}`,
      ).not.toBe('')
    }
  }
  return checked
}

describe('the CSS variables of the space scale', () => {
  test('are the ones Panda hashes for the space tokens', () => {
    expect(spaceVars).toEqual({
      0: token.var('spacing.0'),
      1: token.var('spacing.1'),
      2: token.var('spacing.2'),
      3: token.var('spacing.3'),
      4: token.var('spacing.4'),
      5: token.var('spacing.5'),
      6: token.var('spacing.6'),
      7: token.var('spacing.7'),
      8: token.var('spacing.8'),
      9: token.var('spacing.9'),
    })
  })
})

describe('components that put a space class on an element', () => {
  const cases: Record<string, () => ReactElement> = {
    'the layout components': () => (
      <>
        <Box margin={-2} padding={[1, null, 3]} />
        <Flex gap={2} paddingX={1} />
        <Grid columnGap={1} gap={2} rowGap={3} />
        <Stack gap={[1, 2]} />
        <Inline gap={0.5}>
          <span />
        </Inline>
        <Container marginX="auto" paddingY={2} />
        <Card padding={3} />
        <VStack gap={4} />
        <HStack gap={1} />
        <Box inset={0} left={2} position="absolute" top="auto" />
      </>
    ),
    'the controls': () => (
      <>
        <Button icon={Plus} padding={[2, 4]} text="Save" gap={2} />
        <Button as="a" href="#" padding={2}>
          Link
        </Button>
        <IconButton aria-label="Add" icon={Plus} />
        <TextInput clearButton padding={[2, 3]} value="x" onChange={() => {}} />
        <TextArea padding={2} />
      </>
    ),
    'the display components': () => (
      <>
        <Badge padding={2}>Badge</Badge>
        <Skeleton padding={1} marginTop={2} />
        <Breadcrumbs gap={[1, 3]} maxLength={3}>
          <span>One</span>
          <span>Two</span>
          <span>Three</span>
        </Breadcrumbs>
        <Icon icon={Plus} marginLeft={2} trim />
        <Icon icon={Plus} marginRight={1} />
      </>
    ),
    'the typography components': () => (
      <>
        <KBD padding={2}>K</KBD>
        <Hotkeys gap={2} keys={['Ctrl', 'K']} padding={1} />
      </>
    ),
    'the tabs': () => (
      <>
        <TabList gap={2} marginBottom={2} paddingX={1}>
          <Tab aria-controls="panel" gap={1} icon={Plus} id="tab" label="Tab" padding={[2, 3]} />
        </TabList>
        <TabPanel aria-labelledby="tab" id="panel" padding={2}>
          Panel
        </TabPanel>
      </>
    ),
    'a menu': () => (
      <Menu gap={1} padding={2}>
        <MenuItem gap={2} icon={Plus} padding={[1, 2]} text="Item" />
        <MenuItem padding={2} text="With children">
          <span>Child</span>
        </MenuItem>
      </Menu>
    ),
    'an open popover and tooltip': () => (
      <>
        <Popover content="Popover" open padding={3}>
          <button type="button">Reference</button>
        </Popover>
        <Tooltip content="Tooltip" padding={[1, 2]}>
          <button type="button">Hover</button>
        </Tooltip>
      </>
    ),
    'an autocomplete': () => (
      <Autocomplete
        id="fruit"
        icon={Plus}
        openButton
        options={[{value: 'apple'}]}
        padding={[2, 4]}
        value="apple"
      />
    ),
  }

  test.each(Object.entries(cases))(
    'carry the custom property of each space class: %s',
    (_name, ui) => {
      const {baseElement} = render(<LayerProvider>{ui()}</LayerProvider>)

      const checked = expectEverySpaceClassToHaveItsVar(baseElement)
      expect(checked).toBeGreaterThan(0)
    },
  )
})
