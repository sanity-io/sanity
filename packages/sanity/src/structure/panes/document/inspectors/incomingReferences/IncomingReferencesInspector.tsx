import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type DocumentInspectorComponent, type DocumentInspectorProps} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../../../core/astryx'
import {DocumentInspectorHeader} from '../../documentInspector/DocumentInspectorHeader'
import {IncomingReferencesList} from './IncomingReferencesList'

const layoutStyles = stylex.create({
  layout1: {
    overflow: 'hidden',
  },
  layout2: {
    flex: 1,
  },
})

export const IncomingReferencesInspector: DocumentInspectorComponent = (
  props: DocumentInspectorProps,
) => {
  const {t} = useTranslation()

  return (
    <VStack height="100%" xstyle={layoutStyles.layout1}>
      <DocumentInspectorHeader
        as="header"
        closeButtonLabel={t('incoming-references.close-button-aria-label')}
        flex="none"
        onClose={props.onClose}
        title={t('incoming-references.title')}
      />
      <StudioCard overflow="auto" padding={3} xstyle={layoutStyles.layout2}>
        <IncomingReferencesList />
      </StudioCard>
    </VStack>
  )
}
