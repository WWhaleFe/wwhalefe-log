import styled from "@emotion/styled"
import React, { MouseEvent } from "react"
import { useRouter } from "next/router"
import Tooltip from "src/components/Tooltip"
import {
  nextTagState,
  readTagFilter,
  tagFilterQuery,
} from "src/libs/utils/tagFilter"
import { navigateWithTransition } from "src/libs/utils/viewTransition"

type Props = {
  children: string
  issues?: boolean
}

const Tag: React.FC<Props> = ({ children, issues = false }) => {
  const router = useRouter()

  // 글 카드 링크 안에 있으므로 카드의 글 이동이 함께 실행되지 않게 막는다
  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    navigateWithTransition({
      pathname: issues ? "/issues" : "/",
      query: { tag: children },
    })
  }
  const handleContextMenu = (e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (issues) {
      navigateWithTransition({ pathname: "/issues", query: { tag: children } })
      return
    }
    navigateWithTransition({
      pathname: "/",
      query:
        router.pathname === "/"
          ? tagFilterQuery(
              router.query,
              nextTagState(readTagFilter(router.query), children, "exclude")
            )
          : { exclude: children },
    })
  }

  return (
    <Tooltip
      hoverOnly
      content={
        issues
          ? "누르면 이 태그 이슈만"
          : "누르면 이 태그 글만 · 우클릭하면 제외"
      }
    >
      <StyledWrapper onClick={handleClick} onContextMenu={handleContextMenu}>
        {children}
      </StyledWrapper>
    </Tooltip>
  )
}

export default Tag

const StyledWrapper = styled.div`
  padding: 0.1875rem 0.5rem;
  border-radius: 0.5rem;
  font-family: ${({ theme }) => theme.variables.monoFont};
  font-size: 0.75rem;
  line-height: 1rem;
  color: ${({ theme }) => theme.colors.gray11};
  ${({ theme }) => theme.surfaces.claySoft}
  cursor: pointer;
  transition: color 150ms ${({ theme }) => theme.variables.easing};

  ::before {
    content: "#";
    color: ${({ theme }) => theme.colors.gray9};
  }

  :hover {
    color: ${({ theme }) => theme.colors.gray12};
  }
`
