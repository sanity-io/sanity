import {HStack} from '@astryxdesign/core/HStack'
import {preloadFeatures} from 'motion/react'
import {Fragment, type ReactNode, Suspense, use} from 'react'
import {type ObservablePromise} from 'react-rx'
import {useClient} from 'sanity'

import {DelayedSpinner} from '../components/DelayedSpinner'
import {useDatasets} from '../hooks/useDatasets'
import {type VisionProps} from '../types'

/** What both Vision experiences need to know about the project before they can render */
export interface LoadedVisionProps {
  datasets: string[]
  projectId: string
  defaultDataset: string
}

export interface VisionContainerProps extends VisionProps {
  /** Rendered once the datasets are known, and remounted when the project changes */
  children: (loaded: LoadedVisionProps) => ReactNode
}

/**
 * motion fetches its layout and drag code the first time a component needs it, and drops a press
 * made before it arrives when the drag is started with `useDragControls` and `dragListener={false}`,
 * as the tab strip does. The tool waits for it with the datasets, so the tabs never render without
 * it. A failed fetch renders them anyway: motion then fetches the code itself when it is needed.
 */
let motionFeatures: Promise<unknown> | undefined
function preloadMotionFeatures(): Promise<unknown> {
  motionFeatures ??= preloadFeatures().catch(() => undefined)
  return motionFeatures
}

export function VisionContainer(props: VisionContainerProps) {
  const datasetsClient = useClient({apiVersion: 'v2025-06-27'})
  const datasetsPromise = useDatasets({client: datasetsClient, datasets: props.config.datasets})
  // Started beside the datasets request, so neither waits for the other
  void preloadMotionFeatures()

  return (
    <Suspense
      fallback={
        <HStack align="center" height="100%" justify="center">
          <DelayedSpinner />
        </HStack>
      }
    >
      <LoadedVisionContainer {...props} datasetsPromise={datasetsPromise} />
    </Suspense>
  )
}

function LoadedVisionContainer({
  children,
  client,
  config,
  datasetsPromise,
}: VisionContainerProps & {datasetsPromise: ObservablePromise<string[] | Error>}) {
  const loadedDatasets = use(datasetsPromise)
  use(preloadMotionFeatures())
  const clientConfig = client.config()

  const datasets =
    loadedDatasets instanceof Error
      ? // On error, use the clients configured dataset
        [clientConfig.dataset || 'production']
      : // Otherwise use the loaded list, obviously
        loadedDatasets

  const projectId = clientConfig.projectId || 'default'
  const defaultDataset = config.defaultDataset || clientConfig.dataset || datasets[0]

  return <Fragment key={projectId}>{children({datasets, projectId, defaultDataset})}</Fragment>
}
