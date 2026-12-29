import { memo } from 'react'

// One drawing from cast.ts, hidden from screen readers. Memoised on its string:
// React 19 sets an element's inner HTML again whenever the prop object is new,
// which would replace the drawing on every render, restart its nod and, if the
// pointer is pressed on it at that moment, swallow the click. With memo, the
// same string leaves the element alone.
export const Drawing = memo(function Drawing({ svg, className }: { svg: string; className: string }) {
  return <span className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
})
