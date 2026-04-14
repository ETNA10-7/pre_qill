import { layout, prepare } from '@chenglou/pretext'
import { useLayoutEffect, useState, type RefObject } from 'react'

import { lineHeightPx } from './usePretextMinHeight'

export type MeasureLesson = {
  /** Content width passed into Pretext `layout` */
  widthPx: number
  /** Raw `layout()` height in px (float) */
  pretextHeightPx: number
  /** `layout().lineCount` */
  pretextLineCount: number
  /** `textarea.scrollHeight` after browser layout */
  domScrollHeightPx: number
}

/**
 * Runs Pretext and reads DOM scrollHeight so you can compare “pure math” vs
 * what the textarea reports. Useful for demos where the UI looks the same.
 */
export function useMeasureLesson(
  text: string,
  textareaRef: RefObject<HTMLTextAreaElement | null>
): MeasureLesson | null {
  const [lesson, setLesson] = useState<MeasureLesson | null>(null)

  useLayoutEffect(() => {
    const el = textareaRef.current
    if (!el) return

    const run = () => {
      const widthPx = Math.max(0, el.clientWidth)
      const font = getComputedStyle(el).font
      const lh = lineHeightPx(el)
      const content = text.length ? text : ' '
      const prepared = prepare(content, font, { whiteSpace: 'pre-wrap' })
      const { height, lineCount } = layout(prepared, widthPx, lh)
      setLesson({
        widthPx,
        pretextHeightPx: height,
        pretextLineCount: lineCount,
        domScrollHeightPx: el.scrollHeight,
      })
    }

    run()
    const ro = new ResizeObserver(run)
    ro.observe(el)
    return () => ro.disconnect()
  }, [text, textareaRef])

  return lesson
}
