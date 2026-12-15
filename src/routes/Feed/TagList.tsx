import styled from "@emotion/styled"
import { useRouter } from "next/router"
import React from "react"
import FilterMode from "src/components/FilterMode"
import SectionTitle from "src/components/SectionTitle"
import Tooltip from "src/components/Tooltip"
import { ALL_TAG } from "src/constants"
import { useTagsQuery } from "src/hooks/useTagsQuery"
import {
  nextTagState,
  readTagFilter,
  tagFilterQuery,
} from "src/libs/utils/tagFilter"
import { navigateWithTransition } from "src/libs/utils/viewTransition"

type Props = {}

const TagList: React.FC<Props> = () => {
  const router = useRouter()
  const filter = readTagFilter(router.query)
  const data = useTagsQuery()
  const tagNames = Object.keys(data).filter((tag) => tag !== ALL_TAG)
  const canReset =
    !!filter.include.length || !!filter.exclude.length || filter.mode === "and"
  const isAllActive = !filter.include.length && !filter.exclude.length

  const handleClickAll = () => {
    if (router.pathname !== "/") {
      navigateWithTransition("/")
      return
    }

    navigateWithTransition({
      query: tagFilterQuery(router.query, {
        ...filter,
        include: [],
        exclude: [],
      }),
    })
  }

  const handleClickTag = (tag: string, action: "cycle" | "exclude") => {
    if (router.pathname !== "/") {
      navigateWithTransition({
        pathname: "/",
        query: action === "exclude" ? { exclude: tag } : { tag },
      })
      return
    }

    navigateWithTransition({
      query: tagFilterQuery(router.query, nextTagState(filter, tag, action)),
    })
  }

  return (
    <StyledWrapper>
      <div className="top">
        <SectionTitle count={tagNames.length}>Tags</SectionTitle>
        {router.pathname === "/" && (
          <div className="tools">
            <button
              type="button"
              className="reset"
              disabled={!canReset}
              onClick={() =>
                navigateWithTransition({
                  query: tagFilterQuery(router.query, {
                    include: [],
                    exclude: [],
                    mode: "or",
                  }),
                })
              }
            >
              초기화
            </button>
            <FilterMode
              mode={filter.mode}
              onChange={(mode) =>
                navigateWithTransition({
                  query: tagFilterQuery(router.query, { ...filter, mode }),
                })
              }
            />
          </div>
        )}
      </div>
      <div className="list" data-box>
        <Tooltip
          hoverOnly
          content={isAllActive ? "모든 글을 보는 중" : "태그 조건 모두 지우기"}
        >
          <button
            type="button"
            data-state={isAllActive ? "include" : "none"}
            aria-label={`All 태그, 현재 ${isAllActive ? "포함" : "선택 안 함"}`}
            onClick={handleClickAll}
          >
            {ALL_TAG}
          </button>
        </Tooltip>
        {tagNames.map((tag) => {
          const state = filter.exclude.includes(tag)
            ? "exclude"
            : filter.include.includes(tag)
            ? "include"
            : "none"
          const label = {
            include: "포함",
            exclude: "제외",
            none: "선택 안 함",
          }[state]
          const hint = {
            none: "누르면 포함 · 우클릭하면 제외",
            include: "포함 중 · 한 번 더 누르면 제외",
            exclude: "제외 중 · 한 번 더 누르면 해제",
          }[state]

          return (
            <Tooltip hoverOnly key={tag} content={hint}>
              <button
                type="button"
                data-state={state}
                aria-label={`${tag} 태그, 현재 ${label}`}
                onClick={() => handleClickTag(tag, "cycle")}
                onContextMenu={(event) => {
                  event.preventDefault()
                  handleClickTag(tag, "exclude")
                }}
              >
                {tag}
              </button>
            </Tooltip>
          )
        })}
      </div>
      {!isAllActive && (
        <div className="summary">
          <span>
            {[
              filter.include.length ? `포함 ${filter.include.join(", ")}` : "",
              filter.exclude.length ? `제외 ${filter.exclude.join(", ")}` : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </div>
      )}
    </StyledWrapper>
  )
}

export default TagList

const StyledWrapper = styled.div`
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 32px;
    flex-wrap: wrap;
    gap: 0.25rem;
    margin-bottom: 0.5rem;

    > :first-of-type {
      margin-bottom: 0;
    }
    .label {
      font-size: 0.8125rem;
      color: ${({ theme }) => theme.colors.gray10};
    }
  }

  .tools {
    display: flex;
    margin-left: auto;
    align-items: center;
    gap: 0.5rem;
  }
  .reset {
    box-sizing: border-box;
    height: 32px;
    padding: 0 0.75rem;
    border-radius: 9999px;
    font-size: 12px;
    color: ${({ theme }) => theme.colors.gray11};
    cursor: pointer;
    ${({ theme }) => theme.surfaces.claySoft}

    :disabled {
      opacity: 0.4;
      cursor: default;
    }
    :focus-visible {
      outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
      outline-offset: 2px;
    }
  }

  .list {
    display: flex;
    margin-bottom: 0.75rem;
    gap: 0.375rem;
    padding: 0.25rem 0 0.75rem;
    overflow: scroll;

    scrollbar-width: none;
    -ms-overflow-style: none;
    ::-webkit-scrollbar {
      width: 0;
      height: 0;
    }

    @media (min-width: 1024px) {
      flex-wrap: wrap;
      overflow: visible;
      margin-bottom: 2rem;
      padding: 0.75rem;
      border-radius: 1.5rem;
      ${({ theme }) => theme.surfaces.glass}
    }

    button {
      font-family: inherit;
      font-weight: 400;
      display: block;
      box-sizing: border-box;
      height: 2rem;
      padding: 0 0.75rem;
      border-radius: 9999px;
      font-size: 0.8125rem;
      line-height: 1.25rem;
      color: ${({ theme }) => theme.colors.gray12};
      flex-shrink: 0;
      cursor: pointer;
      ${({ theme }) => theme.surfaces.claySoft}
      transition-property: background-color, color, box-shadow;
      transition-duration: 150ms;
      transition-timing-function: ${({ theme }) => theme.variables.easing};

      :hover {
        border-color: ${({ theme }) => theme.colors.gray8};
      }
      &[data-state="include"] {
        ${({ theme }) => theme.surfaces.activePill}
      }
      &[data-state="exclude"] {
        color: ${({ theme }) => theme.colors.gray10};
        text-decoration: line-through;
        border-style: dashed;
        border-color: ${({ theme }) => theme.colors.gray8};

        ::before {
          content: "−";
          margin-right: 0.25rem;
        }
      }
      :focus-visible {
        outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
        outline-offset: 2px;
      }
    }
  }

  /* PC 는 태그가 모두 보여 칩만으로 알 수 있다. 가로로 넘기는 모바일에서만 요약한다 */
  .summary {
    margin: -0.25rem 0 1.25rem;
    font-size: 0.8125rem;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.gray11};
    overflow-wrap: anywhere;

    @media (min-width: 1024px) {
      display: none;
    }
  }
`
