import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'

import {BrandLogo} from './components/BrandLogo'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Movies Unlimited',

  projectId: 'zp7mbokg',
  dataset: 'production',

  schema: {
    types: schemaTypes,
  },

  logo: BrandLogo,

  plugins: [structureTool()],

  document: {
    // @todo
    //productionUrl: resolveProductionUrl,
  },
})
