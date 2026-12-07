// The kit plugin every workspace loads: the picker, the launcher pill and the build stamp on top of
// the studio, and the health page as a tool.

import {definePlugin, type LayoutProps} from 'sanity'

import {DesignLayer} from './picker/Picker'
import {healthTool} from './stamp/HealthTool'

function DesignLayout(props: LayoutProps) {
  return (
    <>
      {props.renderDefault(props)}
      <DesignLayer />
    </>
  )
}

export const designKit = definePlugin({
  name: 'studio-design/kit',
  plugins: [healthTool()],
  studio: {components: {layout: DesignLayout}},
})

export {defineOption, defineRow} from './options/define'
export {getChoice, useChoice} from './options/store'
