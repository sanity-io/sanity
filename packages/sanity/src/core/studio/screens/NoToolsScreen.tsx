/* oxlint-disable i18next/no-literal-string */
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../astryx'

const styles = stylex.create({
  card: {height: '100%'},
  container: {maxWidth: primitives['--sanity-container-0'], width: '100%'},
  icon: {margin: '-0.375rem'},
  body: {flexBasis: '0%', flexGrow: 1, marginLeft: primitives['--sanity-space-3']},
  muted: {color: 'var(--card-muted-fg-color)'},
  link: {color: 'var(--card-link-color)'},
})

export function NoToolsScreen() {
  return (
    <StudioCard xstyle={styles.card}>
      <HStack align="center" justify="center" height="100%" padding={5}>
        <div {...stylex.props(styles.container)}>
          <StudioCard padding={4} radius={2} shadow={1} tone="caution">
            <HStack>
              <Icon icon={WarningOutlineIcon} size="md" color="warning" xstyle={styles.icon} />
              <VStack gap={3} xstyle={styles.body}>
                <Text as="h1" type="supporting" weight="medium" color="inherit" hasCapsize>
                  No configured tools
                </Text>
                <Text as="p" type="supporting" color="inherit" xstyle={styles.muted} hasCapsize>
                  Please configure a tool in your Studio configuration.
                </Text>
                <Text as="p" type="supporting" color="inherit" hasCapsize>
                  <Link
                    type="inherit"
                    href="https://www.sanity.io/docs/studio-tools"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{color: 'var(--card-link-color)'}}
                  >
                    Learn how to add a tool &rarr;
                  </Link>
                </Text>
              </VStack>
            </HStack>
          </StudioCard>
        </div>
      </HStack>
    </StudioCard>
  )
}
