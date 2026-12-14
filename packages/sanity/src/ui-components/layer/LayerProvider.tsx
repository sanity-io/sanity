import {type ReactNode, use, useCallback, useEffect, useMemo, useState} from 'react'
import {LayerContext, type LayerContextValue} from 'sanity/_singletons'

/** @internal */
export interface LayerProviderProps {
  children?: ReactNode
  /** Added to the parent layer's z-index. */
  zOffset?: number
}

/**
 * Stacks its descendants above the parent layer and tracks whether any nested layer is mounted,
 * so `useLayer().isTopLayer` can tell the topmost overlay apart from the ones below it.
 *
 * @internal
 */
export function LayerProvider({children, zOffset = 0}: LayerProviderProps) {
  const parent = use(LayerContext)
  const parentRegisterChild = parent?.registerChild
  const level = (parent?.level ?? 0) + 1
  const zIndex = (parent?.zIndex ?? 0) + zOffset
  const [childLevels, setChildLevels] = useState<number[]>([])

  useEffect(() => parentRegisterChild?.(level), [parentRegisterChild, level])

  const registerChild = useCallback(
    (childLevel: number) => {
      setChildLevels((prev) => [...prev, childLevel])
      const unregisterFromParent = parentRegisterChild?.(childLevel)
      return () => {
        setChildLevels((prev) => {
          const index = prev.indexOf(childLevel)
          return index === -1 ? prev : prev.toSpliced(index, 1)
        })
        unregisterFromParent?.()
      }
    },
    [parentRegisterChild],
  )

  const value = useMemo((): LayerContextValue => {
    let maxChildLevel = level
    for (const childLevel of childLevels) {
      if (childLevel > maxChildLevel) maxChildLevel = childLevel
    }
    return {
      isTopLayer: childLevels.length === 0,
      level,
      registerChild,
      size: maxChildLevel - level + 1,
      zIndex,
    }
  }, [childLevels, level, registerChild, zIndex])

  return <LayerContext.Provider value={value}>{children}</LayerContext.Provider>
}
