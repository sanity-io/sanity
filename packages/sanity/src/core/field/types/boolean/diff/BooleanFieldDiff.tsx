import {Box, Flex, Text} from '../../../../../ui-kit'
import {useDiffAnnotationColor} from '../../../diff/annotations/hooks'
import {DiffTooltip} from '../../../diff/components/DiffTooltip'
import {FromToArrow} from '../../../diff/components/FromToArrow'
import {useDocumentChange} from '../../../diff/hooks/useDocumentChange'
import {type BooleanDiff, type DiffComponent} from '../../../types'
import {Checkbox, Switch} from '../preview/BooleanPreview'

export const BooleanFieldDiff: DiffComponent<BooleanDiff> = ({diff, schemaType}) => {
  const {fromValue, toValue} = diff
  const {title, options} = schemaType
  const Preview = options?.layout === 'checkbox' ? Checkbox : Switch
  const userColor = useDiffAnnotationColor(diff, [])
  const {showFromValue} = useDocumentChange()
  const showToValue = toValue !== undefined && toValue !== null

  return (
    <Flex alignItems="center">
      <DiffTooltip diff={diff}>
        <Flex alignItems="center">
          {showFromValue && <Preview checked={fromValue} color={userColor} />}

          {showToValue && (
            <>
              {showFromValue && (
                <Box marginX={2}>
                  <FromToArrow />
                </Box>
              )}
              <Preview checked={toValue} color={userColor} />
            </>
          )}
        </Flex>
      </DiffTooltip>

      {showToValue && title && (
        <Box marginLeft={2}>
          <Text size={1} weight="medium" as="div" trim={true}>
            {title}
          </Text>
        </Box>
      )}
    </Flex>
  )
}
