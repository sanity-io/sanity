import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../core/astryx'
import {structureLocaleNamespace} from '../../i18n'

const styles = stylex.create({
  screen: {
    height: '100%',
  },
  container: {
    width: '100%',
    maxWidth: primitives['--sanity-container-0'],
  },
  icon: {
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
    margin: '-0.375rem',
    color: 'var(--card-icon-color)',
  },
  content: {
    flexBasis: '0%',
    flexGrow: 1,
    marginLeft: primitives['--sanity-space-3'],
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
  link: {
    color: 'var(--card-link-fg-color)',
  },
})

export function NoDocumentTypesScreen() {
  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <StudioCard xstyle={styles.screen}>
      <HStack align="center" height="100%" justify="center" padding={5}>
        <div {...stylex.props(styles.container)}>
          <StudioCard padding={4} radius={2} shadow={1} tone="caution">
            <HStack>
              <div>
                <Icon icon={WarningOutlineIcon} xstyle={styles.icon} />
              </div>
              <VStack gap={3} xstyle={styles.content}>
                <Text as="h1" color="inherit" hasCapsize type="label">
                  {t('no-document-types-screen.title')}
                </Text>
                <Text as="p" color="inherit" hasCapsize type="supporting" xstyle={styles.muted}>
                  {t('no-document-types-screen.subtitle')}
                </Text>
                <Text as="p" color="inherit" hasCapsize type="supporting" xstyle={styles.muted}>
                  <Link
                    href="https://www.sanity.io/docs/create-a-schema-and-configure-sanity-studio"
                    rel="noopener noreferrer"
                    target="_blank"
                    type="inherit"
                    xstyle={styles.link}
                  >
                    {t('no-document-types-screen.link-text')}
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
