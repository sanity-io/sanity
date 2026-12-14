import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AddIcon} from '@sanity/icons/Add'
import * as stylex from '@stylexjs/stylex'
import {use, useCallback} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useTasksMode} from '../../context/enabled/useTasksMode'
import {type SidebarTabsIds} from '../../context/navigation/types'
import {useTasksNavigation} from '../../context/navigation/useTasksNavigation'
import {useTasks} from '../../context/tasks/useTasks'
import {tasksLocaleNamespace} from '../../i18n'
import {type TaskStatus} from '../../types'

const fadeIn = stylex.keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

const styles = stylex.create({
  root: {
    height: '100%',
    marginInline: 'auto',
    marginTop: '40%',
    maxWidth: 268,
  },
  centered: {
    alignItems: 'center',
    flexBasis: '0%',
    flexGrow: 1,
    justifyContent: 'center',
  },
  animatedText: {
    animationDuration: '0.2s',
    animationName: fadeIn,
    animationTimingFunction: 'ease-in-out',
  },
  textBlock: {
    paddingBottom: primitives['--sanity-space-6'],
    paddingTop: primitives['--sanity-space-1'],
  },
})

const HEADING_BY_STATUS: Record<
  TaskStatus,
  Record<
    SidebarTabsIds,
    {
      heading: string
      text: string
    }
  >
> = {
  open: {
    assigned: {
      heading: 'empty-state.status.list.open.assigned.heading',
      text: 'empty-state.status.list.open.assigned.text',
    },
    document: {heading: 'empty-state.status.list.open.document.heading', text: ''},
    subscribed: {
      heading: 'empty-state.status.list.open.subscribed.heading',
      text: 'empty-state.status.list.open.subscribed.text',
    },
  },
  closed: {
    assigned: {
      heading: 'empty-state.status.list.closed.assigned.heading',
      text: 'empty-state.status.list.closed.assigned.text',
    },
    document: {heading: 'empty-state.status.list.closed.document.heading', text: ''},
    subscribed: {
      heading: 'empty-state.status.list.closed.subscribed.heading',
      text: 'empty-state.status.list.closed.subscribed.text',
    },
  },
}

export function EmptyStatusListState({status}: {status: TaskStatus}) {
  const {
    state: {activeTabId},
  } = useTasksNavigation()
  const {t} = useTranslation(tasksLocaleNamespace)
  const {heading, text} = HEADING_BY_STATUS[status][activeTabId]
  return (
    <VStack gap={3}>
      <TextWithTone tone="neutral" size={1} weight="semibold">
        {t(heading)}
      </TextWithTone>
      <TextWithTone tone="neutral" size={1}>
        {t(text)}
      </TextWithTone>
    </VStack>
  )
}

const EMPTY_TASK_LIST: Record<
  SidebarTabsIds | 'noActiveDocument',
  {
    heading: string
    text: string
  }
> = {
  assigned: {
    heading: 'empty-state.list.assigned.heading',
    text: 'empty-state.list.assigned.text',
  },
  subscribed: {
    heading: 'empty-state.list.subscribed.heading',
    text: 'empty-state.list.subscribed.text',
  },
  document: {
    heading: 'empty-state.list.document.heading',
    text: 'empty-state.list.document.text',
  },
  noActiveDocument: {
    heading: 'empty-state.list.no-active-document.heading',
    text: 'empty-state.list.no-active-document.text',
  },
}

export function EmptyTasksListState() {
  const {activeDocument} = useTasks()
  const mode = use(useTasksMode())
  const {
    state: {activeTabId},
    setViewMode,
  } = useTasksNavigation()

  const key = !activeDocument && activeTabId === 'document' ? 'noActiveDocument' : activeTabId

  const {heading, text} = EMPTY_TASK_LIST[key]
  const {t} = useTranslation(tasksLocaleNamespace)

  const handleTaskCreate = useCallback(() => {
    setViewMode({type: 'create'})
  }, [setViewMode])
  return (
    <div {...stylex.props(styles.root)}>
      <VStack align="center" gap={3} xstyle={styles.centered}>
        <div key={`${key}-heading`} {...stylex.props(styles.animatedText)}>
          <TextWithTone tone="neutral" size={1} weight="semibold">
            {t(heading)}
          </TextWithTone>
        </div>
        <div key={`${key}-text`} {...stylex.props(styles.animatedText, styles.textBlock)}>
          <TextWithTone tone="neutral" size={1} align="center">
            {t(text)}
          </TextWithTone>
        </div>
        {mode !== 'upsell' && (
          <Button
            icon={AddIcon}
            text={t('empty-state.list.create-new')}
            onClick={handleTaskCreate}
          />
        )}
      </VStack>
    </div>
  )
}
