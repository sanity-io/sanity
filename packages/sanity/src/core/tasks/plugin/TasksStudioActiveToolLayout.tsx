import {Box, Flex, Spinner} from '@sanity/ui'
import {lazy, type ReactNode, Suspense, useState} from 'react'

import {useMediaIndex} from '../../../ui-components/hooks/useMediaQuery'
import {LayerProvider} from '../../../ui-components/layer/LayerProvider'
import {useLayer} from '../../../ui-components/layer/useLayer'
import {toneProps} from '../../../ui-components/tones/tones'
import {type ActiveToolLayoutProps} from '../../config/studio/types'
import {useTasksNavigation} from '../context/navigation/useTasksNavigation'
import {lazyTasksStudioSidebar} from './lazyTasksStudioSidebar'
import {rootFlex, sidebarLayer} from './TasksStudioActiveToolLayout.css'

// The layout renders around every tool, the sidebar (task forms, comment inputs) only once it is
// opened, so its chunk loads then, behind the sidebar's own loading treatment
const TasksStudioSidebar = lazy(lazyTasksStudioSidebar)

const FULLSCREEN_MEDIA_INDEX = 1

function SidebarLayerElement(props: {children: ReactNode; fadeIn: boolean}) {
  const {zIndex} = useLayer()

  return (
    <div
      className={sidebarLayer}
      data-tasks-sidebar-fade-in={props.fadeIn ? '' : undefined}
      data-ui="Layer"
      style={{zIndex}}
    >
      {props.children}
    </div>
  )
}

/**
 * `Layer` sets its position inline, which the sidebar's narrow-screen rules could not override
 * with a class, so the layer is its own element.
 */
function SidebarLayer(props: {children: ReactNode; fadeIn: boolean; zOffset: number}) {
  return (
    <LayerProvider zOffset={props.zOffset}>
      <SidebarLayerElement fadeIn={props.fadeIn}>{props.children}</SidebarLayerElement>
    </LayerProvider>
  )
}

/** The sidebar's loading treatment, shown while the feature check it reads is still pending */
function TasksSidebarFallback() {
  return (
    <Flex
      {...toneProps('default')}
      data-testid="tasks-sidebar-loading"
      flexBasis="0%"
      flexGrow={1}
      flexShrink={1}
      height="100%"
    >
      <Flex alignItems="center" justifyContent="center" flexBasis="0%" flexGrow={1}>
        <Spinner />
      </Flex>
    </Flex>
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
    <Flex className={rootFlex} height="100%" minHeight="100%">
      <Box flexBasis="0%" flexGrow={1} height="100%" overflow={scrollLock ? 'hidden' : 'auto'}>
        {props.renderDefault(props)}
      </Box>

      {isOpen && (
        <SidebarLayer fadeIn={hasBeenClosed} zOffset={100}>
          {/* The sidebar reads the tasks mode, which suspends until the feature check has
              answered; this boundary keeps that wait inside the sidebar, which can be open
              before the check settles (a `?sidebar=tasks` link, the navbar button). */}
          <Suspense fallback={<TasksSidebarFallback />}>
            <TasksStudioSidebar />
          </Suspense>
        </SidebarLayer>
      )}
    </Flex>
  )
}
