// TOOLING BRANCH ONLY: the cube menu scoped to this document pane (LOCAL-CUBE-PLAN, 11 Dec).
import {CubeControl} from '../../../../../core/perspective/navbar/cube/PerspectiveCube'
import {usePaneCubeScope} from '../../usePaneAddress'

/** @internal */
export function PaneCube() {
  return <CubeControl scope={usePaneCubeScope()} />
}
