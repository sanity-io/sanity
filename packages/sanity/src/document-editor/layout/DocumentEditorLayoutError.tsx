import {Card} from '@sanity/ui'
import {Translate, useTranslation} from 'sanity/i18n'
import {Box, Code, Text, VStack} from 'ui5'

import {isDev} from '../../core/environment'
import {documentEditorLocaleNamespace} from '../../core/i18n/localeNamespaces'
import {useDocumentEditorInfo} from '../hooks/useDocumentEditorInfo'

interface DocumentEditorLayoutErrorProps {
  currentMinWidth?: number
  documentType?: string
  minWidth?: number
  paneKey: string
  value?: Record<string, unknown>
}

/** Shown in place of the document layout when the document's type is not in the schema. */
export function DocumentEditorLayoutError(props: DocumentEditorLayoutErrorProps) {
  const {documentType, value, currentMinWidth, paneKey, minWidth} = props
  const {t} = useTranslation(documentEditorLocaleNamespace)
  const {Pane, PaneContent, PaneHeader} = useDocumentEditorInfo().host.components

  return (
    <Pane
      currentMinWidth={currentMinWidth}
      flex={2.5}
      id={paneKey}
      minWidth={minWidth}
      tone="caution"
    >
      <PaneHeader
        title={
          <Translate
            t={t}
            i18nKey="panes.document-pane.document-unknown-type.title"
            values={{documentType}}
          />
        }
      />
      <PaneContent overflow="auto">
        <Box paddingX={4} paddingY={5}>
          <VStack gap={4}>
            {documentType && (
              <Text as="p" trim={true}>
                <Translate
                  t={t}
                  i18nKey="panes.document-pane.document-unknown-type.text"
                  values={{documentType}}
                />
              </Text>
            )}

            {!documentType && (
              <Text as="p" trim={true}>
                {t('panes.document-pane.document-unknown-type.without-schema.text')}
              </Text>
            )}

            {isDev && value && (
              /* oxlint-disable i18next/no-literal-string */
              <>
                <Text as="p" trim={true}>
                  Here is the JSON representation of the document:
                </Text>

                <Card padding={3} overflow="auto" radius={2} shadow={1} tone="inherit">
                  <Code language="json" size={[1, 1, 2]} trim>
                    {JSON.stringify(value, null, 2)}
                  </Code>
                </Card>
              </>
              /* oxlint-enable i18next/no-literal-string */
            )}
          </VStack>
        </Box>
      </PaneContent>
    </Pane>
  )
}
