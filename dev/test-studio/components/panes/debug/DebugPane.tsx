import {Card} from '@astryxdesign/core/Card'
import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {ControlsIcon} from '@sanity/icons/Controls'
import {LinkIcon} from '@sanity/icons/Link'
import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'
import {type UserComponent, usePaneRouter} from 'sanity/structure'

const styles = stylex.create({
  grow: {flexBasis: '0%', flexGrow: 1},
})

const CHILD_LINK_PARAMETERS: Record<string, string> = {}
const PARAMETERIZED_LINK_PARAMS: Record<string, string> = {param1: 'test'}
const PARAMETERIZED_LINK_PAYLOAD = {key: 'foo'}

export const DebugPane: UserComponent = function DebugPane(props) {
  const {childItemId, id, isActive, isSelected, itemId, options, paneKey, urlParams} = props
  const {
    ChildLink,
    ParameterizedLink,
    groupIndex,
    hasGroupSiblings,
    index,
    params,
    payload,
    siblingIndex,
  } = usePaneRouter()

  // this is used to see whether or not the component re-renders.
  //
  // notice that the ID is only created on mount and should not change between
  // subsequent re-renders, therefore this ID will only change when the parent
  // component re-renders.
  const [randomId] = useState(() => Math.floor(Math.random() * 10000000).toString(16))

  return (
    <VStack height="100%">
      <VStack paddingInline={5} paddingBlockEnd={5} gap={3}>
        <Text type="supporting" color="secondary" maxLines={1} as="div">
          Random ID: <code>{randomId}</code>
        </Text>
        <Text type="supporting" color="secondary" maxLines={1} as="div">
          Assigned on pane component mount
        </Text>
      </VStack>

      <VStack padding={2} gap={1}>
        <Card
          padding={0}
          variant={
            isActive && childItemId === 'test'
              ? 'blue'
              : !isActive && childItemId === 'test'
                ? 'muted'
                : 'default'
          }
        >
          <ChildLink childId="test" childParameters={CHILD_LINK_PARAMETERS} data-as="a">
            <HStack align="center" gap={3} padding={3}>
              <Icon icon={LinkIcon} size="sm" />
              <div {...stylex.props(styles.grow)}>
                <Text type="supporting" maxLines={1} as="div">
                  ChildLink
                </Text>
              </div>
              <Icon icon={ChevronRightIcon} size="sm" />
            </HStack>
          </ChildLink>
        </Card>

        <Card padding={0} variant={params?.param1 === 'test' ? 'muted' : 'default'}>
          <ParameterizedLink
            params={PARAMETERIZED_LINK_PARAMS}
            payload={PARAMETERIZED_LINK_PAYLOAD}
            data-as="a"
          >
            <HStack align="center" gap={3} padding={3}>
              <Icon icon={ControlsIcon} size="sm" />
              <div {...stylex.props(styles.grow)}>
                <Text type="supporting" maxLines={1} as="div">
                  ParameterizedLink
                </Text>
              </div>
              <Icon icon={ChevronDownIcon} size="sm" />
            </HStack>
          </ParameterizedLink>
        </Card>
      </VStack>

      <VStack padding={5}>
        <CodeBlock
          language="json"
          size="sm"
          code={JSON.stringify(
            {
              paneRouter: {
                groupIndex,
                hasGroupSiblings,
                index,
                params,
                payload,
                siblingIndex,
              },
              props: {
                childItemId,
                id,
                isActive,
                isSelected,
                itemId,
                options,
                paneKey,
                urlParams,
              },
            },
            null,
            2,
          )}
        />
      </VStack>
    </VStack>
  )
}
