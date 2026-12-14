import {Translate, useTranslation} from 'sanity/i18n'
import {Box, Code, Text, VStack} from '@sanity/ui'

import {isDev} from '../../../../core/environment'
import {structureLocaleNamespace} from '../../../i18n'
import {ErrorPane} from '../../error'
import {inheritedSurface} from './DocumentLayoutError.css'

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

            <Box className={inheritedSurface} padding={3} overflow="auto" radius={2} shadow={1}>
              <Code language="json" size={[1, 1, 2]} trim>
                {JSON.stringify(value, null, 2)}
              </Code>
            </Box>
          </>
          /* oxlint-enable i18next/no-literal-string */
        )}
      </VStack>
    </ErrorPane>
  )
}
