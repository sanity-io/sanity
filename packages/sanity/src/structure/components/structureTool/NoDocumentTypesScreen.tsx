import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {useTranslation} from 'sanity/i18n'
import {Box, Container, Flex, Icon, Link, Text} from '@sanity/ui'

import {toneClassName} from '../../../ui-components/tones/tones'
import {structureLocaleNamespace} from '../../i18n'

export function NoDocumentTypesScreen() {
  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <Box className={toneClassName()} height="100%">
      <Flex alignItems="center" height="100%" justifyContent="center" padding={4}>
        <Container size={0}>
          <Box className={toneClassName('caution')} padding={4} radius={2} shadow={1}>
            <Flex>
              <Box>
                <Icon
                  size={1}
                  muted
                  icon={WarningOutlineIcon}
                  style={{margin: '-0.375rem'}}
                  tone="caution"
                />
              </Box>
              <Flex flexBasis="0%" flexGrow={1} marginLeft={3} gap={3} flexDirection="column">
                <Text as="h1" size={1} weight="medium" trim={true} tone="caution">
                  {t('no-document-types-screen.title')}
                </Text>
                <Text as="p" muted size={1} trim={true} tone="caution">
                  {t('no-document-types-screen.subtitle')}
                </Text>
                <Text as="p" muted size={1} trim={true} tone="caution">
                  <Link
                    href="https://www.sanity.io/docs/create-a-schema-and-configure-sanity-studio"
                    openInNewTab
                    underlined={false}
                    style={{color: 'var(--card-link-fg-color)'}}
                  >
                    {t('no-document-types-screen.link-text')}
                  </Link>
                </Text>
              </Flex>
            </Flex>
          </Box>
        </Container>
      </Flex>
    </Box>
  )
}
