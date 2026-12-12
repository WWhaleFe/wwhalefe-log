import styled from "@emotion/styled"
import React, { useCallback, useEffect, useId, useRef, useState } from "react"
import { createPortal } from "react-dom"

type Props = {
  children: React.ReactElement
  content: React.ReactNode
  disabled?: boolean
  hoverOnly?: boolean
}

export default function Tooltip({
  children,
  content,
  disabled = false,
  hoverOnly = false,
}: Props) {
  const id = useId()
  const anchor = useRef<HTMLSpanElement>(null)
  const bubble = useRef<HTMLSpanElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const touch = useRef(false)
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState({ left: 0, top: 0 })
  const visible = open && !disabled
  const clear = () => clearTimeout(timer.current)
  const close = useCallback(() => {
    clearTimeout(timer.current)
    setOpen(false)
  }, [])
  const schedule = (delay: number) => {
    clear()
    if (!disabled) timer.current = setTimeout(() => setOpen(true), delay)
  }

  useEffect(() => {
    setMounted(true)
    return () => clearTimeout(timer.current)
  }, [])
  useEffect(() => {
    if (disabled) close()
  }, [disabled, close])
  useEffect(() => {
    if (!visible) return
    const place = () => {
      const target = anchor.current?.firstElementChild?.getBoundingClientRect()
      const tip = bubble.current?.getBoundingClientRect()
      if (!target || !tip) return
      const maxLeft = Math.max(8, window.innerWidth - tip.width - 8)
      const below = target.bottom + 8
      const top =
        below + tip.height <= window.innerHeight - 8
          ? below
          : target.top - tip.height - 8
      setPosition({
        left: Math.max(
          8,
          Math.min(maxLeft, target.left + (target.width - tip.width) / 2)
        ),
        top: Math.max(8, Math.min(window.innerHeight - tip.height - 8, top)),
      })
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close()
    }
    place()
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    document.addEventListener("keydown", escape)
    return () => {
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
      document.removeEventListener("keydown", escape)
    }
  }, [visible, content, close])

  return (
    <>
      <span
        ref={anchor}
        css={{ display: "contents" }}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") schedule(300)
        }}
        onPointerLeave={close}
        onFocus={(event) => {
          if (
            !hoverOnly &&
            !disabled &&
            (!touch.current || event.target.matches(":focus-visible"))
          ) {
            clear()
            setOpen(true)
          }
        }}
        onBlur={close}
        onKeyDownCapture={() => {
          touch.current = false
        }}
        onPointerDownCapture={(event) => {
          touch.current = event.pointerType === "touch"
        }}
        onPointerDown={(event) => {
          if (event.pointerType === "touch" && !hoverOnly) schedule(500)
        }}
        onPointerUp={clear}
        onPointerCancel={close}
        onPointerMove={(event) => {
          if (event.pointerType === "touch") close()
        }}
      >
        {React.cloneElement(children, {
          title: undefined,
          "aria-describedby":
            [children.props["aria-describedby"], visible ? id : undefined]
              .filter(Boolean)
              .join(" ") || undefined,
        })}
      </span>
      {mounted &&
        createPortal(
          <Bubble
            ref={bubble}
            id={id}
            role="tooltip"
            aria-hidden={!visible}
            data-open={visible}
            style={position}
          >
            {content}
          </Bubble>,
          document.body
        )}
    </>
  )
}

const Bubble = styled.span`
  position: fixed;
  z-index: 1000;
  max-width: min(240px, calc(100vw - 16px));
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 20px;
  overflow-wrap: anywhere;
  color: ${({ theme }) => theme.colors.gray12};
  ${({ theme }) => theme.surfaces.glassStrong}
  pointer-events: none;
  visibility: hidden;
  opacity: 0;
  transform: translateY(-2px);
  transition: opacity 120ms ${({ theme }) => theme.variables.easing},
    transform 120ms ${({ theme }) => theme.variables.easing}, visibility 120ms;
  &[data-open="true"] {
    visibility: visible;
    opacity: 1;
    transform: translateY(0);
  }
  @media (prefers-reduced-motion: reduce) {
    transform: none;
  }
`
