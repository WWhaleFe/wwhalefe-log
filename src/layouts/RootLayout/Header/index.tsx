import NavBar from "./NavBar"
import Logo from "./Logo"
import ThemeToggle from "./ThemeToggle"
import PostViewToggle from "./PostViewToggle"
import ModeToggle from "./ModeToggle"
import styled from "@emotion/styled"
import { useRouter } from "next/router"
import { useEffect, useState } from "react"
import { zIndexes } from "src/styles/zIndexes"

type Props = {
  fullWidth: boolean
}

const Header: React.FC<Props> = ({ fullWidth }) => {
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 4)

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <>
      {/* 스크롤한 글이 헤더 위·옆 틈으로 비치지 않게 페이지 색 띠로 덮는다 */}
      <StyledVeil aria-hidden data-show={scrolled} />
      <StyledWrapper>
        <div data-full-width={fullWidth} className="container">
          <Logo />
          <div className="nav">
            <ViewSlot
              data-visible={["/", "/issues"].includes(router.pathname)}
              aria-hidden={!["/", "/issues"].includes(router.pathname)}
              {...(!["/", "/issues"].includes(router.pathname)
                ? { inert: "" }
                : {})}
            >
              <div>
                <PostViewToggle />
              </div>
            </ViewSlot>
            <ThemeToggle />
            <div className="desktop-mode">
              <ModeToggle />
            </div>
            <NavBar />
          </div>
        </div>
      </StyledWrapper>
      <MobileMode>
        <ModeToggle />
      </MobileMode>
    </>
  )
}

export default Header

// 헤더 아래 끝(0.75rem + 3rem + 테두리)보다 조금 더 내려와 끝을 부드럽게 흐린다
export const HEADER_VEIL_HEIGHT = 74

const StyledVeil = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: ${zIndexes.header - 1};
  height: ${HEADER_VEIL_HEIGHT}px;
  pointer-events: none;
  background: linear-gradient(
    ${({ theme }) => theme.surfaces.pageColor} 82%,
    transparent
  );
  opacity: 0;
  transition: opacity 0.2s ${({ theme }) => theme.variables.easing};

  &[data-show="true"] {
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

const StyledWrapper = styled.div`
  view-transition-name: site-header;
  z-index: ${zIndexes.header};
  position: sticky;
  top: 0.75rem;
  width: calc(100% - 2rem);
  /* 본문(최대 1680px, 좌우 1rem 여백)과 같은 끝선에서 멈춘다 */
  max-width: calc(1680px - 2rem);
  margin: 0.75rem auto 0;
  border-radius: 1.5rem;
  ${({ theme }) => theme.surfaces.bar}

  .desktop-mode {
    display: flex;
  }
  @media (max-width: 767px) {
    .desktop-mode {
      display: none;
    }
  }

  .container {
    display: flex;
    padding-left: 1rem;
    padding-right: 0.5rem;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    max-width: 1680px;
    height: 3rem;
    margin: 0 auto;
    @media (max-width: 340px) {
      padding-left: 0.75rem;
      padding-right: 0.375rem;
    }
    &[data-full-width="true"] {
      @media (min-width: 768px) {
        padding-left: 6rem;
        padding-right: 6rem;
      }
    }
    .nav {
      display: flex;
      gap: 0.5rem;
      align-items: center;

      @media (max-width: 420px) {
        gap: 0.375rem;
      }
      @media (max-width: 380px) {
        gap: 0.25rem;
      }
    }
  }
`

const ViewSlot = styled.div`
  /* 헤더가 좁아도 줄어들어 잘리지 않게 한다(숨길 때만 폭이 0 으로 줄어든다) */
  flex-shrink: 0;
  display: grid;
  grid-template-columns: 1fr;
  margin-right: 0;
  opacity: 1;
  transition: grid-template-columns 0.36s
      ${({ theme }) => theme.variables.easing},
    margin-right 0.36s ${({ theme }) => theme.variables.easing},
    opacity 0.36s ${({ theme }) => theme.variables.easing};
  > div {
    min-width: 0;
    overflow: hidden;
    display: flex;
  }
  button {
    transform: scale(1);
    transition: transform 0.36s ${({ theme }) => theme.variables.easing};
  }
  &[data-visible="false"] {
    grid-template-columns: 0fr;
    margin-right: -0.5rem;
    opacity: 0;
    @media (max-width: 420px) {
      margin-right: -0.375rem;
    }
    @media (max-width: 380px) {
      margin-right: -0.25rem;
    }
    pointer-events: none;
    button {
      transform: scale(0.6);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    &,
    button {
      transition: none;
    }
  }
`

const MobileMode = styled.div`
  display: none;
  @media (max-width: 767px) {
    display: block;
    margin: 12px 16px 0;
    > div {
      display: flex;
      width: 100%;
    }
    button {
      flex: 1;
    }
  }
`
