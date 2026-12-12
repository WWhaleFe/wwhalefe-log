import Tooltip from "src/components/Tooltip"
import styled from "@emotion/styled"
import Link from "next/link"
import { MdPersonOutline } from "react-icons/md"
import { handleLinkClick } from "src/libs/utils/viewTransition"

const NavBar: React.FC = () => {
  const links = [{ id: 1, name: "About", to: "/about" }]
  return (
    <StyledWrapper className="">
      <ul>
        {links.map((link) => (
          <li key={link.id}>
            <Tooltip content="소개 페이지">
              <Link
                href={link.to}
                onClick={handleLinkClick}
                aria-label="소개 페이지"
              >
                {/* 좁은 화면에서는 글자 대신 아이콘만 보여 헤더 판을 넘지 않게 한다 */}
                <MdPersonOutline className="icon" aria-hidden />
                <span className="text">{link.name}</span>
              </Link>
            </Tooltip>
          </li>
        ))}
      </ul>
    </StyledWrapper>
  )
}

export default NavBar

const StyledWrapper = styled.div`
  flex-shrink: 0;
  ul {
    display: flex;
    flex-direction: row;
    margin: 0;
    li {
      display: block;
      margin-left: 0.25rem;
      @media (max-width: 340px) {
        margin-left: 0;
      }
      a {
        display: block;
        padding: 0.3125rem 0.875rem;
        border: ${({ theme }) => theme.surfaces.dashed};
        border-radius: 9999px;
        font-size: 0.875rem;
        line-height: 1.25rem;
        font-weight: 500;
        color: ${({ theme }) => theme.colors.gray12};
        transition: background-color 150ms
          ${({ theme }) => theme.variables.easing};

        .icon {
          display: none;
        }

        @media (max-width: 767px) {
          display: flex;
          width: 2rem;
          height: 2rem;
          @media (max-width: 340px) {
            width: 1.75rem;
            height: 1.75rem;
          }
          padding: 0;
          justify-content: center;
          align-items: center;
          font-size: 1rem;

          .icon {
            display: block;
          }
          .text {
            display: none;
          }
        }

        :hover {
          ${({ theme }) => theme.surfaces.hover}
        }
        :focus-visible {
          outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
        }
      }
    }
  }
`
