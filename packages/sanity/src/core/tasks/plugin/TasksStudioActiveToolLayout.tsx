import {Card, Layer, useMediaIndex} from '@sanity/ui'
import {lazy, Suspense, useState, ViewTransition} from 'react'
import {css, styled} from 'styled-components'
import {Spinner, Flex, Box} from 'ui5'

import {type ActiveToolLayoutProps} from '../../config/studio/types'
import {studioViewTransitionClass} from '../../viewTransitions/transitionTypes'
import {
  FADE_IN_TRANSITION_TYPE,
  useValueInTransition,
} from '../../viewTransitions/useValueInTransition'
import {useTasksNavigation} from '../context/navigation/useTasksNavigation'
import {lazyTasksStudioSidebar} from './lazyTasksStudioSidebar'
import {sidebarEnter} from './TasksStudioActiveToolLayout.css'

// The layout renders around every tool, the sidebar (task forms, comment inputs) only once it is
// opened, so its chunk loads then, behind the sidebar's own loading treatment
const TasksStudioSidebar = lazy(lazyTasksStudioSidebar)

const FULLSCREEN_MEDIA_INDEX = 1
const POSITION_ABSOLUTE_MEDIA_INDEX = 3

const NO_ANIMATION = studioViewTransitionClass('none')
const SIDEBAR_ENTER = studioViewTransitionClass(sidebarEnter)

const RootFlex = styled(Flex)(({theme}) => {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const media = theme.sanity.media

  return css`
    min-height: 100%;

    @media (max-width: ${media[POSITION_ABSOLUTE_MEDIA_INDEX]}px) {
      position: relative;
    }
  `
})
const SidebarLayer = styled(Layer)(({theme}) => {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const media = theme.sanity.media

  return css`
    display: flex;
    flex-direction: column;
    height: 100%;
    width: 360px;
    border-left: 1px solid var(--card-border-color);
    box-sizing: border-box;
    overflow: hidden;

    box-shadow:
      0px 6px 8px -4px var(--card-shadow-umbra-color),
      0px 12px 17px -1px var(--card-shadow-penumbra-color);

    @media (max-width: ${media[POSITION_ABSOLUTE_MEDIA_INDEX]}px) {
      bottom: 0;
      position: absolute;
      right: 0;
      top: 0;
    }

    @media (max-width: ${media[FULLSCREEN_MEDIA_INDEX]}px) {
      border-left: 0;
      min-width: 100%;
      left: 0;
    }
  `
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
  // The sidebar fades in as it opens, a render later, in a transition of its own: a
  // `<ViewTransition>` only animates in a transition. It closes right away.
  const sidebarShown = useValueInTransition(isOpen, FADE_IN_TRANSITION_TYPE) && isOpen

  // Lock the scroll when the sidebar is open in fullscreen mode
  const scrollLock = mediaIndex <= FULLSCREEN_MEDIA_INDEX && isOpen

  const sidebar = (
    <SidebarLayer height="fill" zOffset={100}>
      {/* The sidebar reads the tasks mode, which suspends until the feature check has answered;
          this boundary keeps that wait inside the sidebar, which can be open before the check
          settles (a `?sidebar=tasks` link, the navbar button). The boundary is inside the
          `<ViewTransition>`, so content it reveals later updates the sidebar without a view
          transition of its own, which would carry no type. */}
      <Suspense fallback={<TasksSidebarFallback />}>
        <TasksStudioSidebar />
      </Suspense>
    </SidebarLayer>
  )

  return (
    <RootFlex height="100%">
      <Box flexBasis="0%" flexGrow={1} height="100%" overflow={scrollLock ? 'hidden' : 'auto'}>
        {props.renderDefault(props)}
      </Box>

      {sidebarShown &&
        (hasBeenClosed ? (
          <ViewTransition default={NO_ANIMATION} enter={SIDEBAR_ENTER}>
            {sidebar}
          </ViewTransition>
        ) : (
          sidebar
        ))}
    </RootFlex>
  )
}
