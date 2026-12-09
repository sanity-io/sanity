// One workspace per project, in project order. A project is added by adding its folder under
// projects/ (rows.ts, index.ts), listing its workspace and plugin here, and its rows in
// kit/options/registry.ts. Every workspace loads every project's plugin: the Stacked view's
// layer switches decide which project's options render, so workspaces differ by dataset and by
// the picker's default scope.

import {defineConfig} from 'sanity'

import {changeLegibilityPlugin} from './projects/change-legibility'
import {fieldLevelPlugin} from './projects/field-level'
import {fieldLevelWorkspace} from './projects/field-level/workspace'
import {localizationPlugin, localizationWorkspace} from './projects/localization'
import {personalizationPlugin, personalizationWorkspace} from './projects/personalization'
import {shellNavPlugin} from './projects/shell-nav'

const projectPlugins = [
  personalizationPlugin(),
  localizationPlugin(),
  changeLegibilityPlugin(),
  shellNavPlugin(),
  fieldLevelPlugin(),
]

export default defineConfig([
  personalizationWorkspace(projectPlugins),
  localizationWorkspace(projectPlugins),
  fieldLevelWorkspace(projectPlugins),
])
