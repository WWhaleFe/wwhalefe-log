import styled from "@emotion/styled"
import { ReactNode, useEffect, useRef, useState } from "react"

type Item = { key: string; label: ReactNode }
type Rect = { left: number; top: number; width: number; height: number }
type Props = {
  items: readonly Item[]
  value: string
  onChange: (key: string) => void
  label: string
  disabled?: boolean
  navigation?: boolean
  // 필터 옆 토글처럼 작은 크기(높이 32px, 글자 12px)
  small?: boolean
  className?: string
}

export default function SlidingTabs({
  items,
  value,
  onChange,
  label,
  disabled,
  navigation,
  small,
  className,
}: Props) {
  const root = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLSpanElement>(null)
  const previous = useRef(value)
  const [rects, setRects] = useState<Rect[]>([])
  const clip = useRef("")

  useEffect(() => {
    const el = root.current!
    let disposed = false
    const measure = (animate = false) => {
      if (disposed || !el.offsetWidth) return
      const buttons = Array.from(
        el.querySelectorAll<HTMLButtonElement>(":scope > button")
      )
      const next = buttons.map((button) => ({
        left: button.offsetLeft,
        top: button.offsetTop,
        width: button.offsetWidth,
        height: button.offsetHeight,
      }))
      const index = items.findIndex((item) => item.key === value)
      const active = next[index]
      if (!active) return
      const to = `inset(${active.top}px ${
        el.clientWidth - active.left - active.width
      }px ${el.clientHeight - active.top - active.height}px ${
        active.left
      }px round 999px)`
      const from = clip.current
      const distance = Math.abs(
        index - items.findIndex((item) => item.key === previous.current)
      )
      if (to !== from) {
        layer
          .current!.getAnimations()
          .forEach((animation) => animation.cancel())
        layer.current!.style.clipPath = to
      }
      if (
        animate &&
        from &&
        from !== to &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        layer.current!.animate([{ clipPath: from }, { clipPath: to }], {
          duration: 380 + Math.min(3, Math.max(0, distance - 1)) * 60,
          easing: "cubic-bezier(.2,0,0,1)",
        })
      clip.current = to
      previous.current = value
      setRects(next)
    }
    measure(true)
    const observer = new ResizeObserver(() => measure())
    observer.observe(el)
    el.querySelectorAll(":scope > button").forEach((button) =>
      observer.observe(button)
    )
    const fonts = () => measure()
    document.fonts.ready.then(fonts)
    document.fonts.addEventListener("loadingdone", fonts)
    return () => {
      disposed = true
      observer.disconnect()
      document.fonts.removeEventListener("loadingdone", fonts)
    }
  }, [items, value])

  return (
    <Wrapper
      ref={root}
      className={className}
      role={navigation ? "navigation" : "group"}
      aria-label={label}
      aria-busy={disabled}
      data-measured={rects.length > 0}
      data-small={small}
    >
      <span className="ind" ref={layer} aria-hidden="true">
        {items.map((item, index) => (
          <span key={item.key} style={rects[index]}>
            {item.label}
          </span>
        ))}
      </span>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          disabled={disabled}
          data-active={item.key === value}
          aria-current={navigation && item.key === value ? "page" : undefined}
          aria-pressed={navigation ? undefined : item.key === value}
          onClick={() => onChange(item.key)}
        >
          {item.label}
        </button>
      ))}
    </Wrapper>
  )
}

const Wrapper = styled.div`
  position: relative;
  display: inline-flex;
  padding: 3px;
  gap: 2px;
  border-radius: 999px;
  flex-shrink: 0;
  ${({ theme }) => theme.surfaces.well}
  > button, .ind > span {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 28px;
    padding: 0 14px;
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
    border-radius: 999px;
    box-sizing: border-box;
  }
  > button {
    position: relative;
    color: ${({ theme }) => theme.colors.gray11};
  }
  > button:hover {
    color: ${({ theme }) => theme.colors.gray12};
  }
  &[data-measured="false"] > button[data-active="true"] {
    ${({ theme }) => theme.surfaces.activePill}
  }
  > button:focus-visible {
    outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
    outline-offset: 2px;
  }
  .ind {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    clip-path: inset(0 100% 0 0);
    ${({ theme }) => theme.surfaces.activePill}
  }
  .ind > span {
    position: absolute;
    padding: 0;
  }
  &[data-small="true"] {
    > button,
    .ind > span {
      height: 24px;
      font-size: 12px;
    }
    > button {
      padding: 0 10px;
    }
  }
  .count {
    padding: 0 6px;
    border-radius: 999px;
    font: 12px/18px ${({ theme }) => theme.variables.monoFont};
    background: ${({ theme }) => theme.surfaces.accent};
    color: ${({ theme }) => theme.surfaces.accentText};
  }
`
