import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {useDiffAnnotationColor} from '../../../diff/annotations/hooks'
import {DiffTooltip} from '../../../diff/components/DiffTooltip'
import {FromToArrow} from '../../../diff/components/FromToArrow'
import {useDocumentChange} from '../../../diff/hooks/useDocumentChange'
import {type BooleanDiff, type DiffComponent} from '../../../types'
import {Checkbox, Switch} from '../preview/BooleanPreview'

const styles = stylex.create({
  arrow: {
    alignItems: 'center',
    display: 'flex',
    marginInline: primitives['--sanity-space-2'],
  },
  title: {
    marginLeft: primitives['--sanity-space-2'],
  },
})

export const BooleanFieldDiff: DiffComponent<BooleanDiff> = ({diff, schemaType}) => {
  const {fromValue, toValue} = diff
  const {title, options} = schemaType
  const Preview = options?.layout === 'checkbox' ? Checkbox : Switch
  const userColor = useDiffAnnotationColor(diff, [])
  const {showFromValue} = useDocumentChange()
  const showToValue = toValue !== undefined && toValue !== null

  return (
    <HStack align="center">
      <DiffTooltip diff={diff}>
        <HStack align="center">
          {showFromValue && <Preview checked={fromValue} color={userColor} />}

          {showToValue && (
            <>
              {showFromValue && (
                <div {...stylex.props(styles.arrow)}>
                  <FromToArrow />
                </div>
              )}
              <Preview checked={toValue} color={userColor} />
            </>
          )}
        </HStack>
      </DiffTooltip>

      {showToValue && title && (
        <div {...stylex.props(styles.title)}>
          <Text as="div" hasCapsize type="label">
            {title}
          </Text>
        </div>
      )}
    </HStack>
  )
}
