// The kit plugin every workspace loads: the picker, the launcher pill and the build stamp on top of
// the studio, and the health page as a tool.

import {definePlugin, type LayoutProps} from 'sanity'

import {DesignLayer} from './picker/Picker'
import {healthTool} from './stamp/HealthTool'

// Dark Reader recolours inline styles, so the project colours and screenshots would lie. This
// meta tag asks it to leave the page alone, as the vision page does.
if (typeof document !== 'undefined' && !document.querySelector('meta[name="darkreader-lock"]')) {
  const meta = document.createElement('meta')
  meta.name = 'darkreader-lock'
  document.head.appendChild(meta)
}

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
