import Tooltip from "src/components/Tooltip"
import styled from "@emotion/styled"
import Router, { useRouter } from "next/router"
import { useEffect, useState } from "react"
import { MdArticle, MdViewList } from "react-icons/md"
import { navigateMode } from "src/libs/utils/viewTransition"

export default function ModeToggle() {
  const router = useRouter()
  const briefing = router.asPath.startsWith("/briefing")
  const [selected, setSelected] = useState(briefing)
  const [pending, setPending] = useState(false)
  useEffect(() => setSelected(briefing), [briefing])
  const toggle = async () => {
    if (pending) return
    const next = !selected
    setSelected(next)
    setPending(true)
    let url = "/"
    if (next) {
      url = "/briefing"
      try {
        const saved = sessionStorage.getItem("wwhalefe-briefing-last")
        if (
          saved &&
          /^\/briefing\/[a-zA-Z0-9_-]+\/\d{4}-\d{2}-\d{2}$/.test(saved)
        )
          url = saved
      } catch {}
    }
    try {
      await navigateMode(url)
    } catch {
    } finally {
      setPending(false)
      // 이동이 취소되면 알약을 실제 주소 쪽으로 되돌린다(Router 는 늘 최신 주소)
      setSelected(Router.asPath.startsWith("/briefing"))
    }
  }
  const label = selected ? "블로그 글 목록으로 보기" : "브리핑 모드로 보기"
  return (
    <Tooltip content={label}>
      <StyledToggle
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={selected}
        aria-busy={pending}
        data-briefing={selected}
        onClick={toggle}
      >
        <span className="thumb" aria-hidden />
        <span className="label" data-on={!selected}>
          <MdArticle className="ico" />
          <span className="tx">Blog</span>
        </span>
        <span className="label" data-on={selected}>
          <MdViewList className="ico" />
          <span className="tx">Briefing</span>
        </span>
      </StyledToggle>
    </Tooltip>
  )
}
const StyledToggle = styled.button`
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  height: 2.125rem;
  padding: 3px;
  border-radius: 999px;
  flex-shrink: 0;
  ${({ theme }) => theme.surfaces.well}
  .thumb {
    position: absolute;
    top: 3px;
    bottom: 3px;
    left: 3px;
    width: calc((100% - 6px) / 2);
    border-radius: 999px;
    ${({ theme }) => theme.surfaces.activePill}
    transform:translateX(0);
    transition: transform 0.32s ${({ theme }) => theme.variables.easing};
  }
  &[data-briefing="true"] .thumb {
    transform: translateX(100%);
  }
  .label {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    padding: 0 0.875rem;
    font-size: 13px;
    white-space: nowrap;
    color: ${({ theme }) => theme.colors.gray11};
  }
  .label[data-on="true"] {
    color: ${({ theme }) => (theme.scheme === "light" ? "#f4f5f6" : "#111214")};
    font-weight: 600;
  }
  .ico {
    display: none;
    width: 15px;
    height: 15px;
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
    outline-offset: 2px;
  }
  @media (max-width: 767px) {
    .tx {
      display: none;
    }
    .ico {
      display: block;
    }
    height: 2rem;
    .label {
      padding: 0 0.5rem;
    }
  }
  @media (max-width: 340px) {
    height: 1.875rem;
    .label {
      padding: 0 0.375rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .thumb {
      transition: none;
    }
  }
`
