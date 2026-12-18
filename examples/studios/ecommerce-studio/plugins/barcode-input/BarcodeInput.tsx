// Copied from `@sanity/cli` (templates/ecommerce/plugins/barcode-input/BarcodeInput.js)

import {Box} from '@sanity/ui'
import {useState} from 'react'
import Barcode from 'react-barcode'
import {type FieldMember, type ObjectInputProps} from 'sanity'
import {MemberField} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {Text} from 'ui5'

import styles from './BarcodeInput.module.css'

interface BarcodeValue {
  barcode?: string
  format?: string
}

export const BarcodeInput = function BarcodeInput(props: ObjectInputProps<BarcodeValue>) {
  const {value, renderInput, renderItem, renderPreview, renderField, members} = props
  const [valid, setValid] = useState(true)

  const memberFields = members.filter((member): member is FieldMember => member.kind === 'field')

  return (
    <>
      <Box className={styles.barcodeRoot}>
        {value && value.barcode && (
          <Barcode
            textAlign="center"
            value={value.barcode}
            format={value.format || ''}
            valid={setValid}
          />
        )}
        {!valid && (
          <Text as="div" className={styles.errorMessage} trim={true}>
            Not a valid {value?.format}
          </Text>
        )}
      </Box>
      <div className={styles.fieldWrapper}>
        {memberFields.map((member) => (
          <MemberField
            key={member.key}
            member={member}
            renderInput={renderInput}
            renderField={renderField}
            renderItem={renderItem}
            renderPreview={renderPreview}
          />
        ))}
      </div>
    </>
  )
}
