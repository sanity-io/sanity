import {sx, type StyleXArg} from '../../sx'

/** The class names of the atomic styles `style` compiles to. */
export function classesOf(style: StyleXArg): string[] {
  return (sx(style).className ?? '').split(' ').filter(Boolean)
}

/** The inline custom properties a dynamic style carries, in the order StyleX wrote them. */
export function inlineValues(style: StyleXArg): string[] {
  return Object.values(sx(style).style ?? {}).map(String)
}
