import {Card} from '@sanity/ui'
import {Box, Flex, Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {MenuSectionDivider} from '../MenuSectionDivider'

/**
 * Chromatic sentinel for the 1px rule between perspective-menu groups. The
 * divider sits inside a group padded 8px across (the menu inset) with 4px
 * vertical padding; start vs end placement moves the rule into that padding
 * so it lines up with a border. TypeScript will not catch a Panda margin or
 * `--card-border-color` shift. Fixture MenuItem copy; menus stay closed.
 */
export function MenuSectionDividerStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 320}}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            start and end placement
          </Text>
          <Card padding={1} radius={2} shadow={2}>
            <Menu>
              <Box paddingX={2} paddingY={1}>
                <Flex flexDirection="column" gap={1}>
                  <MenuItem text="Published" />
                  <MenuItem text="Drafts" />
                </Flex>
                <MenuSectionDivider placement="end" />
              </Box>
              <Box paddingX={2} paddingY={1}>
                <MenuSectionDivider placement="start" />
                <Flex flexDirection="column" gap={1}>
                  <MenuItem text="ASAP" />
                  <MenuItem text="Undecided" />
                </Flex>
              </Box>
            </Menu>
          </Card>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
