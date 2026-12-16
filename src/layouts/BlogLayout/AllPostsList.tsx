import styled from "@emotion/styled"
import { useRouter } from "next/router"
import React, { useEffect, useRef, useState } from "react"
import usePostsQuery from "src/hooks/usePostsQuery"
import { ALL_TAG } from "src/constants"
import { useTagsQuery } from "src/hooks/useTagsQuery"
import { animateUpdate } from "src/libs/utils/viewTransition"
import PostTitleList from "./PostTitleList"
import { readTagFilter } from "src/libs/utils/tagFilter"

const ALL_TAGS = ""

// 메인과 글 상세는 레이아웃이 새로 그려지므로 고른 태그를 여기에 남겨 둔다
let lastSelectedTag = ALL_TAGS

type Props = {}

const AllPostsList: React.FC<Props> = () => {
  const router = useRouter()
  const posts = usePostsQuery()
  const tags = useTagsQuery()
  const [selected, setSelected] = useState(lastSelectedTag)

  const select = (tag: string) => {
    lastSelectedTag = tag
    setSelected(tag)
  }

  // 포함 태그가 하나이고 제외 태그가 없을 때만 드롭다운을 동기화한다
  const filter = readTagFilter(router.query)
  const currentTag =
    filter.include.length === 1 && filter.exclude.length === 0
      ? filter.include[0]
      : undefined
  const prevTag = useRef<string>()
  useEffect(() => {
    if (prevTag.current === currentTag) return
    prevTag.current = currentTag
    if (currentTag !== undefined) select(currentTag)
  }, [currentTag])

  const tagNames = Object.keys(tags).filter((tag) => tag !== ALL_TAG)
  const selectedTag = tagNames.includes(selected) ? selected : ALL_TAGS
  const visiblePosts = selectedTag
    ? posts.filter((post) => post.tags?.includes(selectedTag))
    : posts

  return (
    <PostTitleList
      posts={visiblePosts}
      control={
        <StyledSelect
          aria-label="Filter posts by tag"
          value={selectedTag}
          onChange={(e) => {
            const tag = e.target.value
            animateUpdate(() => select(tag))
          }}
        >
          <option value={ALL_TAGS}>All tags ({posts.length})</option>
          {tagNames.map((tag) => (
            <option key={tag} value={tag}>
              {tag} ({tags[tag]})
            </option>
          ))}
        </StyledSelect>
      }
    />
  )
}

export default AllPostsList

// 브라우저 기본 화살표는 둥근 테두리에 겹치므로 안쪽에 직접 그린다
const chevron = (color: string) => `
  background-image: url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>`
  )}");
  background-repeat: no-repeat;
  background-position: right 0.875rem center;
  background-size: 0.75rem;
`

const StyledSelect = styled.select`
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 2.5rem;
  margin-bottom: 0.75rem;
  padding: 0 2.25rem 0 0.875rem;
  border: ${({ theme }) => theme.surfaces.dashed};
  border-radius: 9999px;
  appearance: none;
  background: transparent;
  ${({ theme }) => chevron(theme.colors.gray10)}
  text-overflow: ellipsis;
  font-family: ${({ theme }) => theme.variables.monoFont};
  font-size: 0.8125rem;
  line-height: 1.25rem;
  color: ${({ theme }) => theme.colors.gray12};
  cursor: pointer;
  transition: background-color 150ms ${({ theme }) => theme.variables.easing};

  :hover {
    ${({ theme }) => theme.surfaces.hover}
    ${({ theme }) => chevron(theme.colors.gray10)}
  }

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
  }

  option {
    color: ${({ theme }) => theme.colors.gray12};
    background: ${({ theme }) => theme.surfaces.pageColor};
  }
`
