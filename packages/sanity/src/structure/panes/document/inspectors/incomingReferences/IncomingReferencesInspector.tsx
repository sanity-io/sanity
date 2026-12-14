import {type DocumentInspectorComponent, type DocumentInspectorProps} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {Card, Flex} from '../../../../../ui-kit'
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
      <Card flex={1} overflow="auto" padding={3}>
        <IncomingReferencesList />
      </Card>
    </Flex>
  )
}
