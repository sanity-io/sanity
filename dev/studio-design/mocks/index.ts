// Every faked value the studio shows. Import from here, never define a mock elsewhere.

import {mocked} from './mocked'

export {isMocked, mocked, type Mocked} from './mocked'
export {MockedChip} from './MockedChip'

/** The deploy line of the build stamp on a local build. A deployed build carries the real time. */
export const DEPLOYED_AT = mocked<string | null>(
  null,
  'Not deployed: this is a local build. A build made by scripts/deploy.mts carries its deploy time.',
)
