import {generateHelpUrl} from '@sanity/generate-help-url'
import {SyncIcon} from '@sanity/icons/Sync'
import * as stylex from '@stylexjs/stylex'
import {useTranslation} from 'sanity/i18n'

import {Card, Container, Heading, Code, Text, Box, Flex, VStack, Link} from '../../../kit'
import {Button} from '../../../ui-components/button/Button'
import {structureLocaleNamespace} from '../../i18n'
import {SerializeError} from '../../structureBuilder/SerializeError'
import {PaneResolutionError} from '../../structureResolvers/PaneResolutionError'

const styles = stylex.create({
  pathSegmentSeparator: {
    '::after': {
      content: '" ➝ "',
      opacity: 0.5,
    },
  },
})

function formatStack(stack: string) {
  return (
    stack
      // Prettify builder functions
      .replace(/\(\.\.\.\)\./g, '(...)\n  .')
      // Remove webpack cruft from function names
      .replace(/__WEBPACK_IMPORTED_MODULE_\d+_+/g, '')
      // Remove default export postfix from function names
      .replace(/___default\./g, '.')
      // Replace full host path, leave only path to JS-file
      .replace(new RegExp(` \\(https?:\\/\\/${window.location.host}`, 'g'), ' (')
  )
}

interface StructureErrorProps {
  error: unknown
  onReload: () => void
}

export function StructureError({error, onReload}: StructureErrorProps) {
  if (!(error instanceof PaneResolutionError)) {
    throw error
  }
  const {cause} = error
  const {t} = useTranslation(structureLocaleNamespace)

  // Serialize errors are well-formatted and should be readable, in these cases a stack trace is
  // usually not helpful. Build errors in dev (with HMR) usually also contains a bunch of garbage
  // instead of an actual error message, so make sure we show the message in these cases as well
  const stack = cause?.stack || error.stack
  const showStack =
    stack && !(cause instanceof SerializeError) && !error.message.includes('Module build failed:')

  const path = cause instanceof SerializeError ? cause.path : []
  const helpId = (cause instanceof SerializeError && cause.helpId) || error.helpId

  return (
    <Card height="fill" overflow="auto" padding={4} sizing="border" tone="critical">
      <Container>
        <Heading as="h2" trim>
          {t('structure-error.header.text')}
        </Heading>

        <Card marginTop={4} padding={4} radius={2} overflow="auto" shadow={1} tone="inherit">
          {path.length > 0 && (
            <VStack gap={2}>
              <Text size={1} weight="medium" as="div" trim={true} tone="critical">
                {t('structure-error.structure-path.label')}
              </Text>
              <Code trim>
                {/* TODO: it seems like the path is off by one and includes */}
                {/* `root` twice  */}
                {path.slice(1).map((segment, i, segments) => (
                  <span
                    key={`${segment}-${i}`}
                    {...stylex.props(i < segments.length - 1 && styles.pathSegmentSeparator)}
                  >
                    {segment}
                  </span>
                ))}
              </Code>
            </VStack>
          )}

          <Flex marginTop={4} gap={2} flexDirection="column">
            <Text size={1} weight="medium" as="div" trim={true} tone="critical">
              {t('structure-error.error.label')}
            </Text>
            <Code trim>{showStack ? formatStack(stack) : error.message}</Code>
          </Flex>

          {helpId && (
            <Box marginTop={4}>
              <Text as="div" trim={true} tone="critical">
                <Link
                  href={generateHelpUrl(helpId)}
                  openInNewTab
                  underlined={false}
                  style={{color: 'var(--card-link-fg-color)'}}
                >
                  {t('structure-error.docs-link.text')}
                </Link>
              </Text>
            </Box>
          )}

          <Box marginTop={4}>
            <Button
              text={t('structure-error.reload-button.text')}
              icon={SyncIcon}
              tone="primary"
              onClick={onReload}
            />
          </Box>
        </Card>
      </Container>
    </Card>
  )
}
