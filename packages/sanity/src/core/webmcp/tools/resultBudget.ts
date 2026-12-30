import {truncateString} from '../../util/unicodeString'

/**
 * How many characters of JSON a tool returns unless the agent asks for more.
 *
 * @internal
 */
export const MAX_RESULT_LENGTH = 1500

/** @internal */
export const getJsonLength = (value: unknown): number => JSON.stringify(value)?.length ?? 0

/** @internal */
export const clipText = (text: string, maxLength: number): string =>
  text.length > maxLength ? truncateString(text, maxLength - 1) : text

/**
 * The first items that fit into `maxLength` characters of JSON.
 *
 * @internal
 */
export const fitItems = <TItem>(items: readonly TItem[], maxLength: number): TItem[] => {
  const fitting: TItem[] = []
  let length = 2
  for (const item of items) {
    length += getJsonLength(item) + 1
    if (length > maxLength) break
    fitting.push(item)
  }
  return fitting
}

/**
 * The first items as a property, with how many there are when they do not all fit.
 *
 * @internal
 */
export const fitList = (
  key: string,
  items: readonly unknown[],
  maxLength: number,
): Record<string, unknown> => {
  const fitting = fitItems(items, maxLength)
  return {
    [key]: fitting,
    ...(fitting.length < items.length ? {[`${key}Total`]: items.length} : {}),
  }
}

/**
 * One page of a list. Always moves on, so that an agent that follows `nextOffset` reaches the end.
 *
 * @internal
 */
export const paginate = <TItem>(
  items: readonly TItem[],
  {offset, maxLength}: {offset: number; maxLength: number},
): {items: TItem[]; nextOffset?: number} => {
  const rest = items.slice(offset)
  const fitting = fitItems(rest, maxLength)
  const page = fitting.length > 0 ? fitting : rest.slice(0, 1)
  const nextOffset = offset + page.length
  return nextOffset < items.length ? {items: page, nextOffset} : {items: page}
}

/** Quotes and line breaks take more room once they are escaped, so a page can be shorter. */
const fitPage = (text: string, end: number, maxLength: number): string => {
  const isHalfCharacter = end > 1 && end < text.length && /[\uD800-\uDBFF]/.test(text[end - 1])
  const page = text.slice(0, isHalfCharacter ? end - 1 : end)
  const length = getJsonLength(page) - 2
  if (length <= maxLength || page.length <= 1) return page
  const shorter = Math.min(page.length - 1, Math.floor((page.length * maxLength) / length))
  return fitPage(text, Math.max(1, shorter), maxLength)
}

/**
 * One page of a text, at most `maxLength` long as JSON, without cutting a character in half.
 *
 * @internal
 */
export const sliceText = (
  text: string,
  {offset, maxLength}: {offset: number; maxLength: number},
): {text: string; nextOffset?: number} => {
  const rest = text.slice(offset)
  const page = fitPage(rest, maxLength, maxLength)
  return page.length === rest.length ? {text: page} : {text: page, nextOffset: offset + page.length}
}
