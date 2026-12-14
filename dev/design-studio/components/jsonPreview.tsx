import {Box, Code} from 'ui5'

export function JSONPreviewDocumentView(props: any) {
  return (
    <Box padding={4} minHeight="100%" className="sanity-tone-transparent">
      <Code language="json" trim>
        {JSON.stringify(props.document.displayed, null, 2)}
      </Code>
    </Box>
  )
}
