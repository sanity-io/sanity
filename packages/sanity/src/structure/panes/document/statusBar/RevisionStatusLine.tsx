import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {RestoreIcon} from '@sanity/icons/Restore'
import * as stylex from '@stylexjs/stylex'
import {format} from 'date-fns/format'
import {type ReactNode, use} from 'react'
import {EventsContext} from 'sanity/_singletons'
import {Translate, useTranslation} from 'sanity/i18n'

import {textStyles} from '../textStyles'
import {useDocumentPane} from '../useDocumentPane'

const styles = stylex.create({
  root: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  icon: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  text: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  emphasis: {
    color: 'var(--card-fg-color)',
    fontStyle: 'normal',
    fontWeight: 500,
  },
})

function Emphasis({children}: {children?: ReactNode}) {
  return <em {...stylex.props(styles.emphasis)}>{children}</em>
}

const TRANSLATE_COMPONENTS = {em: Emphasis}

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
        components={TRANSLATE_COMPONENTS}
        values={{
          date: format(new Date(date), `MMM d, yyyy '@' pp`),
        }}
      />
    ) : null,
    tone: 'caution',
  }

  return (
    <HStack gap={3} padding={2} xstyle={styles.root}>
      <div {...stylex.props(styles.icon)}>
        <Icon icon={RestoreIcon} size="md" xstyle={textStyles.muted} style={{margin: -2}} />
      </div>
      <div {...stylex.props(styles.text)}>
        <Text type="supporting" color="inherit" as="div" maxLines={1} xstyle={textStyles.muted}>
          {revisionNotFound ? (
            <Translate t={t} i18nKey="document-status.revision-not-found" />
          ) : (
            message.text
          )}
        </Text>
      </div>
    </HStack>
  )
}
