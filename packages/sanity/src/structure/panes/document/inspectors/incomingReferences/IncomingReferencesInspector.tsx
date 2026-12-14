import {type DocumentInspectorComponent, type DocumentInspectorProps} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {Box, Flex} from '@sanity/ui'

import {DocumentInspectorHeader} from '../../documentInspector/DocumentInspectorHeader'
import {IncomingReferencesList} from './IncomingReferencesList'

export const IncomingReferencesInspector: DocumentInspectorComponent = (
  props: DocumentInspectorProps,
) => {
  const {t} = useTranslation()

  return (
    <Flex flexDirection="column" height="100%" overflow="hidden">
      <DocumentInspectorHeader
        as="header"
        closeButtonLabel={t('incoming-references.close-button-aria-label')}
        flex="none"
        onClose={props.onClose}
        title={t('incoming-references.title')}
      />
      <Box flexBasis="0%" flexGrow={1} overflow="auto" padding={3} tone="default">
        <IncomingReferencesList />
      </Box>
    </Flex>
  )
}
