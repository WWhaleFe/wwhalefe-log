import { useRouter } from "next/router"
import styled from "@emotion/styled"
import { getCookie } from "cookies-next"
import React, { useEffect, useId, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  MdAccountTree,
  MdViewAgenda,
  MdViewList,
  MdGridView,
  MdDashboard,
  MdNotes,
  MdCheck,
} from "react-icons/md"
import Tooltip from "src/components/Tooltip"
import usePostView, {
  POST_VIEW_COOKIE,
  ISSUE_VIEW_COOKIE,
  parsePostView,
  PostView,
} from "src/hooks/usePostView"
import { animateFeedUpdate } from "src/libs/utils/viewTransition"
import { zIndexes } from "src/styles/zIndexes"
import HeaderIconButton from "./HeaderIconButton"

const feedOptions = [
  { value: "large", name: "큰 카드", Icon: MdViewAgenda },
  { value: "small", name: "작은 목록", Icon: MdViewList },
  { value: "grid", name: "그리드", Icon: MdGridView },
  { value: "bento", name: "벤토", Icon: MdDashboard },
  { value: "title", name: "제목만", Icon: MdNotes },
] as const

const issueOptions = [
  { value: "bundle", name: "묶음", Icon: MdAccountTree } as const,
  ...feedOptions,
]

export default function PostViewToggle() {
  const issues = useRouter().pathname === "/issues"
  const options: readonly {
    value: PostView
    name: string
    Icon: typeof MdViewAgenda
  }[] = issues ? issueOptions : feedOptions
  const [view, setView] = usePostView()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  // 헤더의 보기 칸은 접힐 때 overflow 를 숨기므로, 메뉴는 body 에 띄우고 버튼 아래에 고정한다
  const [place, setPlace] = useState({ top: 0, right: 0 })
  const inside = (node: Node | null) =>
    !!node && (!!root.current?.contains(node) || !!menu.current?.contains(node))
  const id = useId()
  const current = options.find((option) => option.value === view)!
  const close = (restore = false) => {
    setOpen(false)
    if (restore) trigger.current?.focus()
  }
  useEffect(() => {
    const saved = getCookie(issues ? ISSUE_VIEW_COOKIE : POST_VIEW_COOKIE)
    setView(parsePostView(saved, issues ? "bundle" : "large", issues))
  }, [setView, issues])
  useEffect(() => {
    if (!open) return
    const measure = () => {
      const rect = trigger.current?.getBoundingClientRect()
      if (rect)
        setPlace({
          top: rect.bottom + 8,
          right: Math.max(8, window.innerWidth - rect.right),
        })
    }
    measure()
    items.current[options.findIndex((option) => option.value === view)]?.focus()
    const outside = (event: PointerEvent) => {
      if (!inside(event.target as Node)) close()
    }
    document.addEventListener("pointerdown", outside)
    window.addEventListener("resize", measure)
    window.addEventListener("scroll", measure, true)
    return () => {
      document.removeEventListener("pointerdown", outside)
      window.removeEventListener("resize", measure)
      window.removeEventListener("scroll", measure, true)
    }
  }, [open, view, options])
  const select = (value: PostView) => {
    animateFeedUpdate(() => setView(value))
    close(true)
  }
  return (
    <Wrapper
      ref={root}
      onBlur={(event) => {
        if (!inside(event.relatedTarget as Node)) close()
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault()
          close(true)
        }
      }}
    >
      <Tooltip content={`보기 방식: ${current.name}`} disabled={open}>
        <HeaderIconButton
          ref={trigger}
          type="button"
          aria-label={`보기 방식 바꾸기, 현재 ${current.name}`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault()
              setOpen(true)
            }
          }}
        >
          <current.Icon />
        </HeaderIconButton>
      </Tooltip>
      {open &&
        createPortal(
          <Menu
            ref={menu}
            id={id}
            role="menu"
            aria-label="보기 방식"
            style={place}
          >
            {options.map(({ value, name, Icon }, index) => (
              <button
                key={value}
                type="button"
                ref={(node) => {
                  items.current[index] = node
                }}
                role="menuitemradio"
                aria-checked={view === value}
                tabIndex={-1}
                onClick={() => select(value)}
                onKeyDown={(event) => {
                  const delta =
                    event.key === "ArrowDown"
                      ? 1
                      : event.key === "ArrowUp"
                      ? -1
                      : 0
                  if (delta) {
                    event.preventDefault()
                    items.current[
                      (index + delta + options.length) % options.length
                    ]?.focus()
                  }
                  if (event.key === "Home" || event.key === "End") {
                    event.preventDefault()
                    items.current[
                      event.key === "Home" ? 0 : options.length - 1
                    ]?.focus()
                  }
                }}
              >
                <Icon />
                <span>{name}</span>
                {view === value && <MdCheck />}
              </button>
            ))}
          </Menu>,
          document.body
        )}
    </Wrapper>
  )
}
const Wrapper = styled.div`
  position: relative;
  flex-shrink: 0;
`

const Menu = styled.div`
  position: fixed;
  z-index: ${zIndexes.header + 1};
  width: 160px;
  max-width: calc(100vw - 16px);
  padding: 4px;
  border-radius: 14px;
  ${({ theme }) => theme.surfaces.glassStrong}

  button {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    height: 36px;
    padding: 0 8px;
    border-radius: 8px;
    font-size: 13px;
    color: ${({ theme }) => theme.colors.gray12};
    span {
      flex: 1;
      text-align: left;
    }
    svg {
      width: 16px;
      height: 16px;
    }
    &[aria-checked="true"],
    &:hover {
      ${({ theme }) => theme.surfaces.hover}
    }
    &:focus-visible {
      outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
    }
  }
`
