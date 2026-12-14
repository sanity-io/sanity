/* oxlint-disable i18next/no-literal-string */
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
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
  code: {
    color: 'var(--card-code-fg-color)',
    backgroundColor: 'var(--card-code-bg-color)',
  },
})

export function ToolNotFoundScreen(props: {toolName: string}) {
  const {toolName} = props

  return (
    <StudioCard xstyle={styles.card}>
      <HStack align="center" justify="center" height="100%" padding={5}>
        <div {...stylex.props(styles.container)}>
          <StudioCard padding={4} radius={2} shadow={1} tone="caution">
            <HStack>
              <Icon icon={WarningOutlineIcon} size="md" color="warning" xstyle={styles.icon} />
              <VStack gap={3} xstyle={styles.body}>
                <Text as="h1" type="supporting" weight="medium" color="inherit" hasCapsize>
                  Tool not found: <code {...stylex.props(styles.code)}>{toolName}</code>
                </Text>
              </VStack>
            </HStack>
          </StudioCard>
        </div>
      </HStack>
    </StudioCard>
  )
}
