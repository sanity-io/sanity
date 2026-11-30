import {describe, expect, it} from 'vitest'

import {definePlugin} from '../definePlugin'
import {getDefaultPlugins, getDefaultPluginsOptions} from '../resolveDefaultPlugins'
import type {WorkspaceOptions} from '../types'

const workspace = (overrides: Partial<WorkspaceOptions> = {}): WorkspaceOptions => ({
  name: 'default',
  basePath: '/',
  projectId: 'ppsg7ml5',
  dataset: 'test',
  schema: {types: []},
  ...overrides,
})

const pluginNames = (config: WorkspaceOptions) =>
  getDefaultPlugins(getDefaultPluginsOptions(config), config.plugins).map((plugin) => plugin.name)

describe('getDefaultPlugins', () => {
  it('includes the single-doc release plugin by default', () => {
    expect(pluginNames(workspace())).toContain('sanity/singleDocRelease')
  })

  it('leaves the single-doc release plugin out when a plugin turns scheduled drafts off', () => {
    // The resolved `Source.scheduledDrafts.enabled` is reduced across plugins, and the plugin's own
    // components never re-check the flag, so the gate has to agree with the resolved value
    const disablesScheduledDrafts = definePlugin({
      name: 'disables-scheduled-drafts',
      scheduledDrafts: {enabled: false},
    })
    const names = pluginNames(workspace({plugins: [disablesScheduledDrafts()]}))

    expect(names).not.toContain('sanity/singleDocRelease')
    // The shared schedules tool stays, since releases are still enabled
    expect(names).toContain('sanity/schedules')
  })

  it('lets the root workspace option win over a plugin', () => {
    const disablesScheduledDrafts = definePlugin({
      name: 'disables-scheduled-drafts',
      scheduledDrafts: {enabled: false},
    })
    const names = pluginNames(
      workspace({scheduledDrafts: {enabled: true}, plugins: [disablesScheduledDrafts()]}),
    )

    expect(names).toContain('sanity/singleDocRelease')
  })

  it('includes the built-in scheduled publishing plugin when the user declares other plugins', () => {
    const other = definePlugin({name: 'other'})

    expect(pluginNames(workspace({plugins: [other()]}))).toContain('sanity/scheduled-publishing')
  })

  it('leaves the built-in scheduled publishing plugin out next to @sanity/scheduled-publishing', () => {
    const scheduledPublishing = definePlugin({name: '@sanity/scheduled-publishing'})

    expect(pluginNames(workspace({plugins: [scheduledPublishing()]}))).not.toContain(
      'sanity/scheduled-publishing',
    )
  })

  it('leaves the built-in scheduled publishing plugin out when another plugin nests @sanity/scheduled-publishing', () => {
    const scheduledPublishing = definePlugin({name: '@sanity/scheduled-publishing'})
    const bundle = definePlugin({name: 'bundle', plugins: [scheduledPublishing()]})

    expect(pluginNames(workspace({plugins: [bundle()]}))).not.toContain(
      'sanity/scheduled-publishing',
    )
  })

  it('keeps the built-in scheduled publishing plugin next to the deprecated 1.x plugin', () => {
    // flattenConfig strips the 1.x plugin, named `scheduled-publishing`, and reports it as deprecated
    const legacy = definePlugin({name: 'scheduled-publishing'})

    expect(pluginNames(workspace({plugins: [legacy()]}))).toContain('sanity/scheduled-publishing')
  })

  it('leaves the schedules tool out when neither releases nor scheduled drafts are enabled', () => {
    const names = pluginNames(
      workspace({releases: {enabled: false}, scheduledDrafts: {enabled: false}}),
    )

    expect(names).not.toContain('sanity/schedules')
    expect(names).not.toContain('sanity/singleDocRelease')
  })
})
