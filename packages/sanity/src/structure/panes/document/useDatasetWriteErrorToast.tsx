import {useToast} from '@sanity/ui/toast'
import {type ReactNode, useCallback} from 'react'

import {
  isDatasetReadOnlyError,
  isProjectContentFrozenError,
} from '../../../core/error/datasetWriteErrors'
import {useProjectId} from '../../../core/hooks/useProjectId'
import {useTranslation} from '../../../core/i18n/hooks/useTranslation'
import {Translate} from '../../../core/i18n/Translate'
import {structureLocaleNamespace} from '../../i18n'

function ManageLink({children, projectId}: {children?: ReactNode; projectId: string}) {
  return (
    <a
      href={`https://www.sanity.io/manage/project/${projectId}/datasets`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  )
}

const components = {ManageLink}

export function useDatasetWriteErrorToast() {
  const {push} = useToast()
  const projectId = useProjectId()
  const {t} = useTranslation(structureLocaleNamespace)

  return useCallback(
    (error: unknown) => {
      if (isDatasetReadOnlyError(error)) {
        push({
          id: 'dataset-read-only',
          status: 'error',
          closable: true,
          duration: Infinity,
          title: t('dataset-write-error.read-only.title'),
          description: (
            <Translate
              t={t}
              i18nKey="dataset-write-error.read-only.description"
              components={components}
              componentProps={{projectId}}
            />
          ),
        })
        return true
      }

      if (isProjectContentFrozenError(error)) {
        push({
          id: 'project-content-frozen',
          status: 'error',
          closable: true,
          duration: Infinity,
          title: t('dataset-write-error.frozen.title'),
          description: t('dataset-write-error.frozen.description'),
        })
        return true
      }

      return false
    },
    [projectId, push, t],
  )
}
