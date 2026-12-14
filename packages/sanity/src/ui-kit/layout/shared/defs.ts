import {
  aliasDef,
  boxDefs,
  containerDefs,
  flexAliasDefs,
  flexParentDefs,
  gapDefs,
  gridAliasDefs,
  gridParentDefs,
  inlineGapDefs,
  type PropDefs,
} from '../../props'

/** `Box`: the box props. */
export const boxLayoutDefs: PropDefs = boxDefs

/** `Flex`: the box props, the flex container props (`ui5` and v4 spellings) and gaps. */
export const flexLayoutDefs: PropDefs = {
  ...boxDefs,
  ...flexParentDefs,
  ...flexAliasDefs,
  ...gapDefs,
}

/** `Grid`: the box props, the grid container props (`ui5` and v4 spellings) and gaps. */
export const gridLayoutDefs: PropDefs = {
  ...boxDefs,
  alignItems: flexParentDefs['alignItems'],
  justifyContent: flexParentDefs['justifyContent'],
  ...gridParentDefs,
  ...gridAliasDefs,
  ...gapDefs,
}

/** `Stack`: the box props and the gap. */
export const stackLayoutDefs: PropDefs = {...boxDefs, ...gapDefs}

/** `Inline`: the box props; its `gap` is the negative margin technique, not a CSS gap. */
export const inlineLayoutDefs: PropDefs = {
  ...boxDefs,
  ...inlineGapDefs,
  gap: aliasDef('inlineGap'),
}

/** `Container`: the box props and the container width scale. */
export const containerLayoutDefs: PropDefs = {...boxDefs, ...containerDefs}
