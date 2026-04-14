import { layout, prepare } from '@chenglou/pretext'
import { useLayoutEffect, useState, type RefObject } from 'react'

export function lineHeightPx(el: Element): number {
  const s = getComputedStyle(el)
  const lh = s.lineHeight
  if (lh === 'normal') {
    return parseFloat(s.fontSize) * 1.25
  }
  return parseFloat(lh)
}

/**
 * Uses Pretext to size a textarea to its wrapped text without DOM measurement
 * reflow loops (see `@chenglou/pretext` README).
 */
export function usePretextMinHeight(
  enabled: boolean,
  text: string,
  elRef: RefObject<HTMLElement | null>
): { minHeight?: number } {
  const [minHeight, setMinHeight] = useState<number | undefined>(undefined)

  useLayoutEffect(() => {
    if (!enabled) {
      setMinHeight(undefined)
      return
    }
    const el = elRef.current
    if (!el) return

    const measure = () => {
      const width = Math.max(0, el.clientWidth)
      const font = getComputedStyle(el).font
      const lh = lineHeightPx(el)
      const content = text.length ? text : ' '
      const prepared = prepare(content, font, { whiteSpace: 'pre-wrap' })
      const { height } = layout(prepared, width, lh)
      setMinHeight(Math.max(Math.ceil(height), Math.ceil(lh)))
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [enabled, text, elRef])

  if (!enabled) return {}
  return minHeight !== undefined ? { minHeight } : {}
}
