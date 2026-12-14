import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {Translate, useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../../core/astryx'
import {isDev} from '../../../../core/environment'
import {structureLocaleNamespace} from '../../../i18n'
import {ErrorPane} from '../../error'

interface DocumentLayoutErrorProps {
  currentMinWidth?: number
  documentType?: string
  minWidth?: number
  paneKey: string
  value?: Record<string, unknown>
}

export function DocumentLayoutError(props: DocumentLayoutErrorProps) {
  const {documentType, value, currentMinWidth, paneKey, minWidth} = props
  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <ErrorPane
      currentMinWidth={currentMinWidth}
      flex={2.5}
      minWidth={minWidth}
      paneKey={paneKey}
      title={
        <Translate
          t={t}
          i18nKey="panes.document-pane.document-unknown-type.title"
          values={{documentType}}
        />
      }
      tone="caution"
    >
      <VStack gap={4}>
        {documentType && (
          <Text color="inherit" as="p" hasCapsize>
            <Translate
              t={t}
              i18nKey="panes.document-pane.document-unknown-type.text"
              values={{documentType}}
            />
          </Text>
        )}

        {!documentType && (
          <Text color="inherit" as="p" hasCapsize>
            {t('panes.document-pane.document-unknown-type.without-schema.text')}
          </Text>
        )}

        {isDev && value && (
          /* oxlint-disable i18next/no-literal-string */
          <>
            <Text color="inherit" as="p" hasCapsize>
              Here is the JSON representation of the document:
            </Text>

            <StudioCard padding={3} overflow="auto" radius={2} shadow={1} tone="inherit">
              <CodeBlock
                code={JSON.stringify(value, null, 2)}
                language="json"
                hasCopyButton={false}
                hasLanguageLabel={false}
                size="sm"
                width="100%"
              />
            </StudioCard>
          </>
          /* oxlint-enable i18next/no-literal-string */
        )}
      </VStack>
    </ErrorPane>
  )
}
