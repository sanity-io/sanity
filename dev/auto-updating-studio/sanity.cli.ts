import {defineCliConfig} from 'sanity/cli'

import {dataset, projectId} from './apiConfig'

export default defineCliConfig({
  api: {dataset, projectId},
  deployment: {
    appId: 'ka1afc9k0yeyilf1plj931ay',

    autoUpdates: true,
  },
})
