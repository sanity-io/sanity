// Every faked value the studio shows. Import from here, never define a mock elsewhere.

import {mocked} from './mocked'

export {isMocked, mocked, type Mocked} from './mocked'
export {MockedChip} from './MockedChip'

/** The deploy line of the build stamp. Real once scripts/deploy.mts writes it at deploy time. */
export const DEPLOYED_AT = mocked<string | null>(
  null,
  'Not deployed: this is a local build. scripts/deploy.mts will write the deploy time into the stamp.',
)
