import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {Card, Stack, Text} from '@sanity/ui'
import {type StringInputProps} from 'sanity'

import styles from './articleStyles.module.css'

export function ColocatedHeadlineInput(props: StringInputProps) {
  return (
    <Card padding={3} className={styles.wrapper} data-testid="colocated-headline-input">
      <Stack gap={2}>
        <Text size={1} className={styles.badge}>
          <DocumentTextIcon /> Custom Colocated Headline Component Marker
        </Text>
        {props.renderDefault(props)}
      </Stack>
    </Card>
  )
}
