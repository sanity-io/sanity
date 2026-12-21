import {defineConfig} from 'sanity'

import {opaqueThirdPartyPlugin} from './case05b-opaque-plugin'

export default defineConfig({
  name: 'opaque-test',
  projectId: 'demo',
  dataset: 'production',
  plugins: [opaqueThirdPartyPlugin()],
  schema: {types: []},
})
