import {Code, Box} from '@sanity/ui'

import {toneProps} from '../../ui/tones'

export function JSONPreviewDocumentView(props: any) {
  return (
    <Box overflow="auto" style={{minHeight: '100%'}} {...toneProps('transparent')}>
      <Box padding={4}>
        <Code language="json" size={1} trim>
          {JSON.stringify(props.document.displayed, null, 2)}
        </Code>
      </Box>
    </Box>
  )
}
