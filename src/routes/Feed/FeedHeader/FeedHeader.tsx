import { useRouter } from "next/router"
import React from "react"
import OrderButtons from "./OrderButtons"
import styled from "@emotion/styled"
import { DEFAULT_CATEGORY } from "src/constants"
import { stripLeadingEmoji } from "src/libs/utils"

type Props = {
  count: number
}

const FeedHeader: React.FC<Props> = ({ count }) => {
  const router = useRouter()
  const category = `${router.query.category || ``}` || DEFAULT_CATEGORY

  return (
    <StyledWrapper>
      <h1>{stripLeadingEmoji(category)} Posts</h1>
      <span className="count">{count}편</span>
      <OrderButtons />
    </StyledWrapper>
  )
}

export default FeedHeader

const StyledWrapper = styled.div`
  display: flex;
  margin-bottom: 1rem;
  gap: 0.75rem;
  align-items: center;

  h1 {
    font-size: 1.5rem;
    line-height: 2rem;
    font-weight: 700;
  }
  .count {
    flex: 1;
    font: 12px/18px ${({ theme }) => theme.variables.monoFont};
    color: ${({ theme }) => theme.colors.gray10};
  }
`
