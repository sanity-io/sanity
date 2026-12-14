import {Code} from '@astryxdesign/core/Code'
import {Heading} from '@astryxdesign/core/Heading'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {generateHelpUrl} from '@sanity/generate-help-url'
import {SyncIcon} from '@sanity/icons/Sync'
import * as stylex from '@stylexjs/stylex'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../core/astryx'
import {Button} from '../../../ui-components/button/Button'
import {structureLocaleNamespace} from '../../i18n'
import {SerializeError} from '../../structureBuilder/SerializeError'
import {PaneResolutionError} from '../../structureResolvers/PaneResolutionError'

const styles = stylex.create({
  screen: {
    height: '100%',
  },
  container: {
    width: '100%',
    maxWidth: primitives['--sanity-container-2'],
  },
  details: {
    marginTop: primitives['--sanity-space-4'],
  },
  block: {
    marginTop: primitives['--sanity-space-4'],
  },
  code: {
    whiteSpace: 'pre-wrap',
  },
  segmentSeparator: {
    '::after': {
      content: '" ➝ "',
      opacity: 0.5,
    },
  },
  label: {
    color: 'var(--card-fg-color)',
  },
  link: {
    color: 'var(--card-link-fg-color)',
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
    <StudioCard overflow="auto" padding={4} tone="critical" xstyle={styles.screen}>
      <div {...stylex.props(styles.container)}>
        <Heading hasCapsize level={2}>
          {t('structure-error.header.text')}
        </Heading>

        <StudioCard
          overflow="auto"
          padding={4}
          radius={2}
          shadow={1}
          tone="inherit"
          xstyle={styles.details}
        >
          {path.length > 0 && (
            <VStack gap={2}>
              <Text as="div" color="inherit" hasCapsize type="label" xstyle={styles.label}>
                {t('structure-error.structure-path.label')}
              </Text>
              <Code xstyle={styles.code}>
                {/* TODO: it seems like the path is off by one and includes */}
                {/* `root` twice  */}
                {path.slice(1).map((segment, i, segments) => (
                  <span
                    key={`${segment}-${i}`}
                    {...stylex.props(i < segments.length - 1 && styles.segmentSeparator)}
                  >
                    {segment}
                  </span>
                ))}
              </Code>
            </VStack>
          )}

          <VStack gap={2} xstyle={styles.block}>
            <Text as="div" color="inherit" hasCapsize type="label" xstyle={styles.label}>
              {t('structure-error.error.label')}
            </Text>
            <Code xstyle={styles.code}>{showStack ? formatStack(stack) : error.message}</Code>
          </VStack>

          {helpId && (
            <div {...stylex.props(styles.block)}>
              <Text as="div" color="inherit" hasCapsize type="body">
                <Link
                  href={generateHelpUrl(helpId)}
                  rel="noopener noreferrer"
                  target="_blank"
                  type="inherit"
                  xstyle={styles.link}
                >
                  {t('structure-error.docs-link.text')}
                </Link>
              </Text>
            </div>
          )}

          <div {...stylex.props(styles.block)}>
            <Button
              text={t('structure-error.reload-button.text')}
              icon={SyncIcon}
              tone="primary"
              onClick={onReload}
            />
          </div>
        </StudioCard>
      </div>
    </StudioCard>
  )
}
