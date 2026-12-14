import {lazy, Suspense, useState} from 'react'

import {Box, Card, Flex, Layer, Spinner, useMediaIndex} from '../../../ui-kit'
import {type ActiveToolLayoutProps} from '../../config/studio/types'
import {useTasksNavigation} from '../context/navigation/useTasksNavigation'
import {lazyTasksStudioSidebar} from './lazyTasksStudioSidebar'
import {rootFlex, sidebarLayer} from './TasksStudioActiveToolLayout.css'

// The layout renders around every tool, the sidebar (task forms, comment inputs) only once it is
// opened, so its chunk loads then, behind the sidebar's own loading treatment
const TasksStudioSidebar = lazy(lazyTasksStudioSidebar)

const FULLSCREEN_MEDIA_INDEX = 1
const POSITION_ABSOLUTE_MEDIA_INDEX = 3

/** The sidebar's loading treatment, shown while the feature check it reads is still pending */
function TasksSidebarFallback() {
  return (
    <Card display="flex" flex={1} height="fill" data-testid="tasks-sidebar-loading">
      <Flex alignItems="center" justifyContent="center" flexBasis="0%" flexGrow={1}>
        <Spinner />
      </Flex>
    </Card>
  )
}

export default function TasksStudioActiveToolLayout(props: ActiveToolLayoutProps) {
  const mediaIndex = useMediaIndex()
  const {
    state: {isOpen},
  } = useTasksNavigation()

  // A sidebar that is already open when the layout mounts appears without fading in
  const [hasBeenClosed, setHasBeenClosed] = useState(!isOpen)
  if (!isOpen && !hasBeenClosed) {
    setHasBeenClosed(true)
  }

  // Lock the scroll when the sidebar is open in fullscreen mode
  const scrollLock = mediaIndex <= FULLSCREEN_MEDIA_INDEX && isOpen
  return (
    <Flex className={rootFlex} height="100%">
      <Box flexBasis="0%" flexGrow={1} height="100%" overflow={scrollLock ? 'hidden' : 'auto'}>
        {props.renderDefault(props)}
      </Box>

      {isOpen && (
        <Layer
          className={sidebarLayer}
          data-tasks-sidebar-fade-in={hasBeenClosed ? '' : undefined}
          zOffset={100}
        >
          {/* The sidebar reads the tasks mode, which suspends until the feature check has
              answered; this boundary keeps that wait inside the sidebar, which can be open
              before the check settles (a `?sidebar=tasks` link, the navbar button). */}
          <Suspense fallback={<TasksSidebarFallback />}>
            <TasksStudioSidebar />
          </Suspense>
        </Layer>
      )}
    </Flex>
  )
}
