import {type Mock} from 'vitest'

import {type DocumentEditorTitle, useDocumentTitle} from '../useDocumentTitle'

export const useDocumentTitleMockReturn: DocumentEditorTitle = {
  title: 'Test Title',
  error: undefined,
}

export const mockUseDocumentTitle = useDocumentTitle as Mock<typeof useDocumentTitle>
