import {type ReactNode} from 'react'
import {Text, VStack} from 'ui5'

import {detailValue} from './Confirmation.styles.css'

interface ConfirmationDetailProps {
  label: string
  children: ReactNode
}

/** @internal */
export const ConfirmationDetail = ({label, children}: ConfirmationDetailProps) => (
  <VStack gap={2}>
    <Text as="dt" size={1} muted>
      {label}
    </Text>
    <Text as="dd" size={1} className={detailValue}>
      {children}
    </Text>
  </VStack>
)
