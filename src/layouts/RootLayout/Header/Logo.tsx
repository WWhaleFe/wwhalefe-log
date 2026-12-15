import Link from "next/link"
import useActiveTab from "src/hooks/useActiveTab"
import { useEffect, useState } from "react"
import { CONFIG } from "site.config"
import styled from "@emotion/styled"
import { handleLinkClick } from "src/libs/utils/viewTransition"

const SCROLL_TOP_THRESHOLD = 8

const Logo = () => {
  const active = useActiveTab()
  const [isAtTop, setIsAtTop] = useState(true)

  useEffect(() => {
    const handleScroll = () => setIsAtTop(window.scrollY < SCROLL_TOP_THRESHOLD)

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <StyledWrapper
      href="/"
      aria-label={CONFIG.blog.title}
      data-at-top={isAtTop}
      onClick={handleLinkClick}
    >
      <span className="mark" aria-hidden />
      {CONFIG.blog.title}
      {/* 늘 그려 두고 여닫기만 해서 Blog ↔ Briefing 전환 때 이 글자만 옆으로 펼쳐지고 접힌다 */}
      <span
        className={`sub ${active !== "blog" ? "on" : ""}`}
        aria-hidden={active === "blog"}
      >
        <span>/ {active === "blog" ? "briefing" : active}</span>
      </span>
    </StyledWrapper>
  )
}

export default Logo

const StyledWrapper = styled(Link)`
  view-transition-name: site-logo;
  /* 모드 전환 때 로고 전체가 사진으로 늘어나며 겹치지 않게, 로고는 그대로 두고 .sub 만 움직인다 */
  html.modetx & {
    view-transition-name: none;
  }
  display: flex;
  gap: 0.5rem;
  align-items: center;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  /* 좁은 화면에서도 로고가 두 줄로 꺾이지 않게 한다 */
  white-space: nowrap;
  flex-shrink: 0;
  @media (max-width: 380px) {
    gap: 0.375rem;
    font-size: 0.9375rem;
  }
  @media (max-width: 340px) {
    font-size: 0.875rem;
    /* 320px 대에서는 표시등을 빼 단추들이 헤더 판 안에 들어오게 한다 */
    .mark {
      display: none;
    }
  }
  color: ${({ theme }) => theme.colors.gray12};
  transition: font-size 0.2s ${({ theme }) => theme.variables.easing};

  .sub {
    display: inline-grid;
    grid-template-columns: 0fr;
    margin-left: -0.5rem;
    opacity: 0;
    font-family: ui-monospace, "SF Mono", monospace;
    font-size: 13px;
    font-weight: 400;
    color: ${({ theme }) => theme.colors.gray11};
    white-space: nowrap;
    transition: grid-template-columns 0.42s cubic-bezier(0.2, 0, 0, 1),
      margin-left 0.42s cubic-bezier(0.2, 0, 0, 1), opacity 0.28s ease;
  }
  .sub > span {
    min-width: 0;
    overflow: hidden;
    transform: translateX(-0.5rem);
    transition: transform 0.42s cubic-bezier(0.2, 0, 0, 1);
  }
  .sub.on {
    grid-template-columns: 1fr;
    margin-left: 0;
    opacity: 1;
  }
  .sub.on > span {
    transform: none;
  }
  @media (max-width: 767px) {
    .sub {
      display: none;
    }
  }

  /* 로고 앞 라임 표시등: 사이트 전체에서 라임은 이 점과 개수 배지에만 쓴다 */
  .mark {
    flex: 0 0 auto;
    width: 0.625rem;
    height: 0.625rem;
    border-radius: 9999px;
    background: ${({ theme }) => theme.surfaces.accent};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.surfaces.hairline};
  }

  &[data-at-top="true"] {
    font-size: 1.125rem;

    @media (max-width: 420px) {
      font-size: 1.0625rem;
    }
    @media (max-width: 380px) {
      font-size: 0.9375rem;
    }
    @media (max-width: 340px) {
      font-size: 0.875rem;
    }

    @media (min-width: 768px) {
      font-size: 1.375rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`
