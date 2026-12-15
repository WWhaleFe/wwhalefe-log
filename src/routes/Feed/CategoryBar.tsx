import styled from "@emotion/styled"
import { useRouter } from "next/router"
import { useMemo } from "react"
import SlidingTabs from "src/components/SlidingTabs"
import { DEFAULT_CATEGORY } from "src/constants"
import { useCategoriesQuery } from "src/hooks/useCategoriesQuery"
import { stripLeadingEmoji } from "src/libs/utils"
import { navigateWithTransition } from "src/libs/utils/viewTransition"

// 이슈·브리핑의 출처 줄과 같은 자리·크기의 분류 줄
const CategoryBar: React.FC = () => {
  const router = useRouter()
  const data = useCategoriesQuery()
  const current = `${router.query.category || ``}` || DEFAULT_CATEGORY
  const key = JSON.stringify(data)
  const items = useMemo(
    () =>
      Object.entries(JSON.parse(key) as Record<string, number>).map(
        ([name, count]) => ({
          key: name,
          label: (
            <>
              {stripLeadingEmoji(name)}
              <span className="count">{count}</span>
            </>
          ),
        })
      ),
    [key]
  )

  return (
    <StyledWrapper>
      <SlidingTabs
        className="categories"
        items={items}
        value={current}
        onChange={(category) => {
          const { category: _, ...query } = router.query
          navigateWithTransition({
            query:
              category === DEFAULT_CATEGORY ? query : { ...query, category },
          })
        }}
        label="글 분류"
      />
    </StyledWrapper>
  )
}

export default CategoryBar

const StyledWrapper = styled.div`
  display: flex;
  padding: 5px;
  border-radius: 24px;
  view-transition-name: src-bar;
  ${({ theme }) => theme.surfaces.clay}

  .categories > button,
  .categories .ind > span {
    height: 34px;
    font-size: 15px;
    font-weight: 600;
  }
  /* 개수의 라임 바탕은 고른 칸에만 둔다 */
  .categories > button .count {
    background: none;
    color: inherit;
    opacity: 0.7;
  }

  @media (max-width: 767px) {
    .categories {
      flex: 1;
      flex-wrap: wrap;
      border-radius: 19px;
    }
    .categories > button {
      flex: 1 1 auto;
      padding: 0 8px;
    }
    .categories > button,
    .categories .ind > span {
      height: 32px;
      font-size: 14px;
    }
  }
`
