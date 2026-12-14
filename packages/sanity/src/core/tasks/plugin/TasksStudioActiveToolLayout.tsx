import * as stylex from '@stylexjs/stylex'
import {lazy, Suspense, useState} from 'react'

import {Box, Card, Flex, Layer, Spinner, useMediaIndex} from '../../../kit'
import {type ActiveToolLayoutProps} from '../../config/studio/types'
import {useTasksNavigation} from '../context/navigation/useTasksNavigation'
import {lazyTasksStudioSidebar} from './lazyTasksStudioSidebar'

// The layout renders around every tool, the sidebar (task forms, comment inputs) only once it is
// opened, so its chunk loads then, behind the sidebar's own loading treatment
const TasksStudioSidebar = lazy(lazyTasksStudioSidebar)

const FULLSCREEN_MEDIA_INDEX = 1

const styles = stylex.create({
  rootFlex: {
    minHeight: '100%',
    position: {'default': null, '@media (max-width: 1200px)': 'relative'},
  },
  sidebarLayer: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    width: 360,
    borderLeftWidth: {'default': 1, '@media (max-width: 600px)': 0},
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--card-border-color)',
    boxSizing: 'border-box',
    overflow: 'hidden',
    boxShadow:
      '0px 6px 8px -4px var(--card-shadow-umbra-color), 0px 12px 17px -1px var(--card-shadow-penumbra-color)',
    position: {'default': 'relative', '@media (max-width: 1200px)': 'absolute'},
    bottom: {'default': null, '@media (max-width: 1200px)': 0},
    right: {'default': null, '@media (max-width: 1200px)': 0},
    top: {'default': null, '@media (max-width: 1200px)': 0},
    left: {'default': null, '@media (max-width: 600px)': 0},
    minWidth: {'default': null, '@media (max-width: 600px)': '100%'},
  },
})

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
    <Flex height="100%" xstyle={styles.rootFlex}>
      <Box flexBasis="0%" flexGrow={1} height="100%" overflow={scrollLock ? 'hidden' : 'auto'}>
        {props.renderDefault(props)}
      </Box>

      {isOpen && (
        <Layer
          data-tasks-sidebar-fade-in={hasBeenClosed ? '' : undefined}
          xstyle={styles.sidebarLayer}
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
