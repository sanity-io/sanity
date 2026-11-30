import {use, useMemo} from 'react'
import {
  HasUsedScheduledPublishingPromiseContext,
  ScheduledPublishingEnabledContext,
  ScheduledPublishingModePromiseContext,
} from 'sanity/_singletons'

import type {ToolMenuProps} from '../../../../config/studio/types'
import {SCHEDULED_PUBLISHING_TOOL_NAME} from '../../../../scheduledPublishing/constants'
import {ToolCollapseMenu} from './ToolCollapseMenu'
import {ToolVerticalMenu} from './ToolVerticalMenu'

/**
 * @hidden
 * @beta */
export function StudioToolMenu(props: ToolMenuProps) {
  const {context, isSidebarOpen, tools, ...restProps} = props
  // Studio's own Schedules tool is listed once the feature check has answered and the dataset has
  // scheduled something before. Both answers are promises that this menu suspends on, up to the
  // studio's loading screen, so the tool list is painted once. `enabled` is only true where
  // Studio's scheduled publishing plugin is loaded; elsewhere the contexts are empty, nothing
  // suspends, and a `schedules` tool is someone else's (the `@sanity/scheduled-publishing`
  // plugin's, which replaces Studio's), so it is listed as is.
  // @TODO SAPP-4633: this is the one async check the layout waits for before it paints. See if it
  // can go, by always rendering the tool's button and rendering a placeholder screen inside the
  // tool when scheduled publishing is not enabled, instead of hiding the button.
  const enabled = use(ScheduledPublishingEnabledContext)
  const modePromise = use(ScheduledPublishingModePromiseContext)
  const hasUsedPromise = use(HasUsedScheduledPublishingPromiseContext)
  const mode = modePromise ? use(modePromise) : null
  // A failed feature check settles the answer on its own: the probe is not waited for then
  const hasUsed = mode !== null && hasUsedPromise ? use(hasUsedPromise) : false
  const hideScheduledPublishingTool = enabled && (mode === null || !hasUsed)

  const visibleTools = useMemo(
    () =>
      tools.filter((tool) => {
        if (tool.name === SCHEDULED_PUBLISHING_TOOL_NAME && hideScheduledPublishingTool) {
          return false
        }
        return true
      }),
    [hideScheduledPublishingTool, tools],
  )

  if (visibleTools.length <= 1) {
    return null
  }
  if (context === 'sidebar') {
    return <ToolVerticalMenu isVisible={isSidebarOpen} tools={visibleTools} {...restProps} />
  }

  return <ToolCollapseMenu tools={visibleTools} {...restProps} />
}
