import {Kbd} from '@astryxdesign/core/Kbd'

/** `Kbd` reads a plus sign as the separator between keys, and takes a lone one as `plus` */
function toKbdKey(key: string): string {
  return key === '+' ? 'plus' : key
}

/** The keycaps of a shortcut, from the names of its keys, already named for the platform */
export function VisionKeys({keys}: {keys: readonly string[]}) {
  return <Kbd keys={keys.map(toKbdKey).join('+')} />
}
