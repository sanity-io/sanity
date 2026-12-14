import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {type ToolMenuProps, ToolLink} from 'sanity'

export function ToolMenu(props: ToolMenuProps) {
  const {context, tools, closeSidebar} = props
  const Stack = context === 'sidebar' ? VStack : HStack

  return (
    <Stack gap={3}>
      {tools.map((tool) => (
        <ToolLink key={tool.name} name={tool.name}>
          {tool.title}
        </ToolLink>
      ))}

      {context === 'topbar' && <Button label="Close drawer" onClick={closeSidebar} />}
    </Stack>
  )
}
