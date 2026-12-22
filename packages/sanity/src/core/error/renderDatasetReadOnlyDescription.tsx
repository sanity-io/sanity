import {type ReactNode} from 'react'

import {type TFunction} from '../i18n/types'
import {Translate} from '../i18n/Translate'

function ManageDatasetsLink({children, projectId}: {children?: ReactNode; projectId: string}) {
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

const components = {ManageLink: ManageDatasetsLink}

export function renderDatasetReadOnlyDescription(
  t: TFunction<any, any>,
  i18nKey: string,
  projectId: string,
): ReactNode {
  return (
    <Translate
      t={t}
      i18nKey={i18nKey}
      components={components}
      componentProps={{projectId}}
    />
  )
}
