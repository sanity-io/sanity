import {RestoreIcon} from '@sanity/icons/Restore'
import * as stylex from '@stylexjs/stylex'
import {format} from 'date-fns/format'
import {type ReactNode, use} from 'react'
import {EventsContext} from 'sanity/_singletons'
import {Translate, useTranslation} from 'sanity/i18n'

import {Box, Flex, Icon, Text} from '../../../../kit'
import {useDocumentPane} from '../useDocumentPane'

const styles = stylex.create({
  date: {
    color: 'var(--card-fg-color)',
    fontStyle: 'normal',
    fontWeight: 500,
  },
})

function RevisionDate(props: {children?: ReactNode}) {
  return <em {...stylex.props(styles.date)}>{props.children}</em>
}

export function RevisionStatusLine(): React.JSX.Element {
  const {displayed, revisionNotFound} = useDocumentPane()
  // Using the context instead of  `useEvents` because the context could not exist if the document pane is not using the events store and is instead
  // using the legacy timeline store.
  const events = use(EventsContext)
  const revision = events?.revision
  const revisionEvent = events?.events.find((ev) => ev.id === revision?.revisionId)

  const {t} = useTranslation()
  const date = revisionEvent?.timestamp || displayed?._updatedAt || displayed?._createdAt

  const message = {
    name: 'revision',
    text: date ? (
      <Translate
        t={t}
        i18nKey="document-status.revision-from"
        values={{
          date: format(new Date(date), `MMM d, yyyy '@' pp`),
        }}
        components={{em: RevisionDate}}
      />
    ) : null,
    tone: 'caution',
  }

  return (
    <>
      <Flex flexBasis="0%" flexGrow={1} gap={3} padding={2}>
        <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
          <Icon muted size={1} icon={RestoreIcon} style={{margin: '-0.375rem'}} />
        </Box>
        <Box flexBasis="0%" flexGrow={1}>
          <Text as="div" muted size={1} truncate={1} trim={true}>
            {revisionNotFound ? (
              <Translate t={t} i18nKey="document-status.revision-not-found" />
            ) : (
              message.text
            )}
          </Text>
        </Box>
      </Flex>
    </>
  )
}
