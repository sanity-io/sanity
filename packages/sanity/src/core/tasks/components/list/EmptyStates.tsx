import {AddIcon} from '@sanity/icons/Add'
import * as stylex from '@stylexjs/stylex'
import {use, useCallback} from 'react'
import {Text, Flex, Box, VStack} from 'ui5'

import {Button} from '../../../../ui-components/button/Button'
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
    maxWidth: 268,
    marginLeft: 'auto',
    marginRight: 'auto',
    height: '100%',
    marginTop: '40%',
  },
  animatedText: {
    animationName: fadeIn,
    animationDuration: '0.2s',
    animationTimingFunction: 'ease-in-out',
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
      <Text size={1} weight="semibold" as="div" trim={true}>
        {t(heading)}
      </Text>
      <Text size={1} as="div" trim={true}>
        {t(text)}
      </Text>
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
      <Flex
        flexDirection={'column'}
        gap={3}
        alignItems={'center'}
        flexBasis="0%"
        flexGrow={1}
        justifyContent={'center'}
      >
        <Text
          className={stylex.props(styles.animatedText).className}
          key={key}
          size={1}
          weight="semibold"
          as="div"
          trim={true}
        >
          {t(heading)}
        </Text>
        <Box paddingBottom={6} paddingTop={1}>
          <Text
            className={stylex.props(styles.animatedText).className}
            key={key}
            size={1}
            align="center"
            as="div"
            trim={true}
          >
            {t(text)}
          </Text>
        </Box>
        {mode !== 'upsell' && (
          <Button
            icon={AddIcon}
            text={t('empty-state.list.create-new')}
            onClick={handleTaskCreate}
          />
        )}
      </Flex>
    </div>
  )
}
