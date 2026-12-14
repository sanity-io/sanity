import {HStack} from '@astryxdesign/core/HStack'
import {Spinner} from '@astryxdesign/core/Spinner'
import {VStack} from '@astryxdesign/core/VStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {lazy, Suspense, useState} from 'react'

import {Layer, StudioCard, useMediaIndex} from '../../astryx'
import {type ActiveToolLayoutProps} from '../../config/studio/types'
import {useTasksNavigation} from '../context/navigation/useTasksNavigation'
import {lazyTasksStudioSidebar} from './lazyTasksStudioSidebar'

// The layout renders around every tool, the sidebar (task forms, comment inputs) only once it is
// opened, so its chunk loads then, behind the sidebar's own loading treatment
const TasksStudioSidebar = lazy(lazyTasksStudioSidebar)

const FULLSCREEN_MEDIA_INDEX = 1
const POSITION_ABSOLUTE_MEDIA_INDEX = 3

const styles = stylex.create({
  root: {
    '@media (max-width: 1200px)': {
      position: 'relative',
    },
    'height': '100%',
    'minHeight': '100%',
  },
  content: {
    flexBasis: '0%',
    flexGrow: 1,
    height: '100%',
  },
  contentLocked: {
    overflow: 'hidden',
  },
  contentScrollable: {
    overflow: 'auto',
  },
  layer: {
    '@media (max-width: 1200px)': {
      bottom: 0,
      position: 'absolute',
      right: 0,
      top: 0,
    },
    '@media (max-width: 600px)': {
      left: 0,
      minWidth: '100%',
    },
    'borderLeftColor': 'var(--card-border-color)',
    'borderLeftStyle': 'solid',
    'borderLeftWidth': {
      'default': 1,
      '@media (max-width: 600px)': 0,
    },
    'boxShadow': semantic['--sanity-elevation-3'],
    'boxSizing': 'border-box',
    'display': 'flex',
    'flexDirection': 'column',
    'height': '100%',
    'overflow': 'hidden',
    'width': 360,
  },
  fallback: {
    display: 'flex',
    flex: 1,
    height: '100%',
  },
  fallbackContent: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

/** The sidebar's loading treatment, shown while the feature check it reads is still pending */
function TasksSidebarFallback() {
  return (
    <StudioCard data-testid="tasks-sidebar-loading" xstyle={styles.fallback}>
      <HStack align="center" justify="center" xstyle={styles.fallbackContent}>
        <Spinner shade="subtle" />
      </HStack>
    </StudioCard>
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
    <HStack xstyle={styles.root}>
      <div
        {...stylex.props(
          styles.content,
          scrollLock ? styles.contentLocked : styles.contentScrollable,
        )}
      >
        {props.renderDefault(props)}
      </div>

      {isOpen && (
        <Layer {...stylex.props(styles.layer)} zOffset={100}>
          {/* The sidebar reads the tasks mode, which suspends until the feature check has
              answered; this boundary keeps that wait inside the sidebar, which can be open
              before the check settles (a `?sidebar=tasks` link, the navbar button). */}
          <Suspense fallback={<TasksSidebarFallback />}>
            <TasksStudioSidebar fadeIn={hasBeenClosed} />
          </Suspense>
        </Layer>
      )}
    </HStack>
  )
}
