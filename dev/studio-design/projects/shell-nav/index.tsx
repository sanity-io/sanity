// Shell and Navigation: no workspace of its own yet, only its plugin, which every workspace loads.
// Document tabs wrap the Structure tool (a tools resolver); the navbar layout is a style sheet the
// navbar renders while its row is on B.

import {definePlugin, type NavbarProps} from 'sanity'

import {withDocTabs} from './docTabs/DocTabsTool'
import {NavLayoutStyles} from './navLayout'

function Navbar(props: NavbarProps) {
  return (
    <>
      <NavLayoutStyles />
      {props.renderDefault(props)}
    </>
  )
}

export const shellNavPlugin = definePlugin({
  name: 'studio-design/shell-nav',
  tools: (prev) =>
    prev.map((tool) =>
      tool.name === 'structure' ? {...tool, component: withDocTabs(tool.component)} : tool,
    ),
  studio: {components: {navbar: Navbar}},
})
