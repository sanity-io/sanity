import {mediaLibrary} from '../../media-library/plugin'
import {canvasIntegration} from '../canvas/canvasIntegrationPlugin'
import {comments} from '../comments-v2/plugin'
import {comments as commentsLegacy} from '../comments/plugin'
import {diffView} from '../diffView/plugin'
import {releases} from '../releases/plugin'
import {schedules} from '../schedules/plugin'
import {singleDocRelease} from '../singleDocRelease/plugin'
import {tasks} from '../tasks/plugin'
import {variants} from '../variants/plugin'
import {webmcp} from '../webmcp/plugin'
import {type DefaultPluginsOptions, isDefaultPluginIncluded} from './defaultPluginsOptions'

const defaultPlugins = (options: DefaultPluginsOptions) => [
  variants({metadata: options.variants.metadata}),
  options.comments.legacy ? commentsLegacy() : comments(),
  tasks(),
  releases({metadata: options.releases.metadata}),
  canvasIntegration(),
  mediaLibrary(),
  schedules(options),
  singleDocRelease(),
  diffView(),
  webmcp(),
]

export function getDefaultPlugins(options: DefaultPluginsOptions) {
  return defaultPlugins(options).filter((plugin) => isDefaultPluginIncluded(plugin.name, options))
}
