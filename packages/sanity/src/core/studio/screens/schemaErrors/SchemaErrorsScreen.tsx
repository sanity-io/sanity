import {Grid} from '@astryxdesign/core/Grid'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Schema} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useEffect} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {StudioCard, useStudioToast} from '../../../astryx'
import {type SchemaErrorContext} from '../../../config/SchemaError'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useCopyToClipboard} from '../../hooks/useCopyToClipboard'
import {formatSchemaErrorsToMarkdown} from './formatSchemaErrorsToMarkdown'
import {reportWarnings} from './reportWarnings'
import {SchemaProblemGroups} from './SchemaProblemGroups'

export interface SchemaErrorsScreenProps {
  schema: Schema
  /** Which workspace and source the schema belongs to, when the thrower knew it */
  context?: SchemaErrorContext
}

const styles = stylex.create({
  screen: {height: '100%'},
  container: {maxWidth: primitives['--sanity-container-1'], width: '100%', marginInline: 'auto'},
  columns: {gridTemplateColumns: 'max-content auto'},
})

function ContextRow(props: {label: string; value: string}) {
  return (
    <>
      <Text type="supporting" weight="medium" as="div" hasCapsize>
        {props.label}
      </Text>
      <Text type="code" size="xsm" as="div" hasCapsize>
        {props.value}
      </Text>
    </>
  )
}

export function SchemaErrorsScreen({schema, context}: SchemaErrorsScreenProps) {
  const groupsWithErrors =
    schema._validation?.filter((group) =>
      group.problems.some((problem) => problem.severity === 'error'),
    ) || []

  useEffect(() => reportWarnings(schema), [schema])

  const toast = useStudioToast()
  // Every call carries an inline default: prepareConfig throws above LocaleProvider,
  // so on that path there is no translator and a bare key would reach the screen.
  const {t} = useTranslation('studio')
  const {t: tCopyPaste} = useTranslation('copy-paste')
  const [, copy] = useCopyToClipboard()
  const handleCopyToClipboard = async () => {
    const errorsText = formatSchemaErrorsToMarkdown(groupsWithErrors, context)

    try {
      const ok = await copy(errorsText)
      if (ok) {
        toast.push({
          status: 'success',
          title: t(
            'about-dialog.version-info.copy-to-clipboard-button.copied-text',
            'Copied to clipboard',
          ),
        })
      } else {
        toast.push({
          status: 'error',
          title: tCopyPaste(
            'copy-paste.on-copy.validation.clipboard-not-supported.title',
            'Clipboard not supported',
          ),
        })
      }
    } catch {
      toast.push({
        status: 'error',
        title: tCopyPaste(
          'copy-paste.on-copy.validation.clipboard-not-supported.title',
          'Clipboard not supported',
        ),
      })
    }
  }

  return (
    <StudioCard
      data-testid="studio-error-screen"
      data-error="Schema errors"
      overflow="auto"
      paddingY={[4, 5, 6, 7]}
      paddingX={4}
      xstyle={styles.screen}
    >
      <div {...stylex.props(styles.container)}>
        <VStack gap={8}>
          <HStack justify="between" align="center" gap={2}>
            <Heading level={1} hasCapsize>
              {t('schema-errors.title', 'Schema errors')}
            </Heading>
            <Button
              text={t(
                'about-dialog.version-info.copy-to-clipboard-button.text',
                'Copy to clipboard',
              )}
              onClick={handleCopyToClipboard}
            />
          </HStack>
          {context && (
            <StudioCard
              border
              padding={4}
              radius={2}
              tone="transparent"
              data-testid="schema-error-location"
            >
              <VStack gap={3}>
                <Text type="supporting" weight="medium" as="div" hasCapsize>
                  {t('schema-errors.location.title', 'Error location')}
                </Text>
                <Grid gap={2} xstyle={styles.columns}>
                  <ContextRow
                    label={t('schema-errors.location.workspace', 'Workspace')}
                    value={context.workspaceName}
                  />

                  <ContextRow
                    label={t('schema-errors.location.project-id', 'Project ID')}
                    value={context.projectId}
                  />
                  <ContextRow
                    label={t('schema-errors.location.dataset', 'Dataset')}
                    value={context.dataset}
                  />
                </Grid>
              </VStack>
            </StudioCard>
          )}
          <SchemaProblemGroups problemGroups={groupsWithErrors} />
        </VStack>
      </div>
    </StudioCard>
  )
}
