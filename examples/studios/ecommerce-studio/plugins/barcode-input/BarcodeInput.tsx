// Copied from `@sanity/cli` (templates/ecommerce/plugins/barcode-input/BarcodeInput.js)

import {Banner} from '@astryxdesign/core/Banner'
import {VStack} from '@astryxdesign/core/VStack'
import {useState} from 'react'
import Barcode from 'react-barcode'
import {type FieldMember, type ObjectInputProps} from 'sanity'
import {MemberField} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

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
      <VStack align="center" gap={4} paddingBlock={4}>
        {value && value.barcode && (
          <Barcode
            textAlign="center"
            value={value.barcode}
            format={value.format || ''}
            valid={setValid}
          />
        )}
        {!valid && <Banner status="error" title={`Not a valid ${value?.format}`} />}
      </VStack>
      <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1em'}}>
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
