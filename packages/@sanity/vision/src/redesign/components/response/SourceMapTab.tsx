import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {type ContentSourceMap} from '@sanity/client'
import {useMemo} from 'react'
import {useTranslation} from 'sanity/i18n'

import {ResultView, type ResultViewCopy} from '../../../components/ResultView'
import {visionLocaleNamespace} from '../../../i18n'
import {VisionText} from '../../../ui/VisionText'
import {type OneOffSourceMap} from '../../hooks/useOneOffSourceMap'
import {parseSourceMapDocuments} from '../../util/documentListResult'
import * as styles from '../redesign.module.css'
import {DocumentListView} from './documentList/DocumentListView'
import {ResultGraph} from './ResultGraph'
import {ResultJson} from './ResultJson'

/** The views of the Content Source Map tab, the same ones the result has */
export type SourceMapView = 'json' | 'tree' | 'graph' | 'documents'

export interface SourceMapTabProps {
  /** The response's source map, or the one the tab fetched for it */
  sourceMap: ContentSourceMap | undefined
  /** The tab's own fetch of a source map */
  oneOff: Pick<OneOffSourceMap, 'status' | 'error'>
  /** Fetches the current query once with a source map; `undefined` while there is none to run */
  onFetch: (() => void) | undefined
  /** Opens the Options tab on the "Include content source map" switch */
  onRevealOption: () => void
  dataset: string
  view: SourceMapView
  /** Id of the element showing the source map, which the view menu controls */
  id: string
  copy: ResultViewCopy
}

/**
 * The response's Content Source Map. JSON, Tree and Graph show the whole source map, and
 * Documents lists the documents it maps the result to, whether or not the result projected their
 * `_id` and `_type`.
 */
export function SourceMapTab(props: SourceMapTabProps) {
  const {sourceMap, oneOff, onFetch, onRevealOption, dataset, view, id, copy} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const documents = useMemo(
    () => (sourceMap && view === 'documents' ? parseSourceMapDocuments(sourceMap) : undefined),
    [sourceMap, view],
  )

  if (!sourceMap) {
    const fetching = oneOff.status === 'fetching'
    return (
      <VStack data-testid="vision-source-map-empty" id={id} padding={3}>
        <VStack gap={5}>
          <VisionText muted size={1} as="div">
            {oneOff.status === 'done'
              ? t('vision.source-map.empty-after-fetch')
              : t('vision.source-map.empty')}
          </VisionText>
          <VStack gap={3}>
            <HStack>
              <Button
                label={t('vision.source-map.fetch')}
                variant="secondary"
                size="sm"
                data-testid="vision-source-map-fetch"
                isDisabled={!onFetch || fetching}
                isLoading={fetching}
                onClick={onFetch}
              />
            </HStack>
            <VisionText muted size={1} as="div">
              {t('vision.source-map.fetch.description')}
            </VisionText>
            {oneOff.status === 'failed' && (
              <VisionText
                data-testid="vision-source-map-fetch-error"
                size={1}
                as="div"
                tone="critical"
              >
                {t('vision.source-map.fetch.error', {message: oneOff.error})}
              </VisionText>
            )}
          </VStack>
          <VStack gap={3}>
            <VisionText muted size={1} as="div">
              {t('vision.source-map.include-hint')}
            </VisionText>
            <HStack>
              <Button
                label={t('vision.source-map.show-option')}
                variant="ghost"
                size="sm"
                data-testid="vision-source-map-show-option"
                onClick={onRevealOption}
              />
            </HStack>
          </VStack>
        </VStack>
      </VStack>
    )
  }

  return (
    <div className={styles.sourceMapTab} data-fill={view === 'tree' ? undefined : ''}>
      {documents ? (
        <div data-testid="vision-source-map">
          <DocumentListView datasetName={dataset} id={id} resolvePreviews parsed={documents} />
        </div>
      ) : view === 'json' ? (
        <div data-testid="vision-source-map">
          <ResultJson id={id} label={t('vision.source-map.editor')} value={sourceMap} />
        </div>
      ) : view === 'graph' ? (
        <div data-testid="vision-source-map">
          <ResultGraph copy={copy} id={id} value={sourceMap} />
        </div>
      ) : (
        <VStack className={styles.treeContent} data-testid="vision-source-map" id={id} padding={3}>
          <ResultView copy={copy} data={sourceMap} datasetName={dataset} />
        </VStack>
      )}
    </div>
  )
}
