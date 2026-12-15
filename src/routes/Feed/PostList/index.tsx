import { useRouter } from "next/router"
import React, { useEffect, useState } from "react"
import PostCollection from "./PostCollection"
import { FeedHeader } from "../FeedHeader"
import { DEFAULT_CATEGORY } from "src/constants"
import usePostsQuery from "src/hooks/usePostsQuery"
import styled from "@emotion/styled"
import { matchTagFilter, readTagFilter } from "src/libs/utils/tagFilter"

type Props = {
  q: string
}

const PostList: React.FC<Props> = ({ q }) => {
  const router = useRouter()
  const data = usePostsQuery()
  const [filteredPosts, setFilteredPosts] = useState(data)

  const filter = readTagFilter(router.query)
  const includeKey = filter.include.join("\0")
  const excludeKey = filter.exclude.join("\0")
  const filterMode = filter.mode
  const currentCategory = `${router.query.category || ``}` || DEFAULT_CATEGORY
  const currentOrder = `${router.query.order || ``}` || "desc"

  useEffect(() => {
    const tagFilter = {
      include: includeKey ? includeKey.split("\0") : [],
      exclude: excludeKey ? excludeKey.split("\0") : [],
      mode: filterMode,
    }
    setFilteredPosts(() => {
      let newFilteredPosts = data
      // keyword
      newFilteredPosts = newFilteredPosts.filter((post) => {
        const tagContent = post.tags ? post.tags.join(" ") : ""
        const searchContent = post.title + post.summary + tagContent
        return searchContent.toLowerCase().includes(q.toLowerCase())
      })

      // 포함 태그는 OR 면 하나라도, AND 면 모두 일치해야 하고 제외 태그는 모두 피해야 한다
      newFilteredPosts = newFilteredPosts.filter((post) =>
        matchTagFilter(post.tags, tagFilter)
      )

      // category
      if (currentCategory !== DEFAULT_CATEGORY) {
        newFilteredPosts = newFilteredPosts.filter(
          (post) =>
            post && post.category && post.category.includes(currentCategory)
        )
      }
      // order
      if (currentOrder !== "desc") {
        newFilteredPosts = newFilteredPosts.reverse()
      }

      return newFilteredPosts
    })
  }, [
    data,
    q,
    includeKey,
    excludeKey,
    filterMode,
    currentCategory,
    currentOrder,
  ])

  return (
    <>
      <FeedHeader count={filteredPosts.length} />
      <div className="my-2">
        {!filteredPosts.length && <StyledEmpty>맞는 글이 없습니다</StyledEmpty>}
        <PostCollection posts={filteredPosts} />
      </div>
    </>
  )
}

export default PostList

const StyledEmpty = styled.p`
  margin: 0 0 1rem;
  padding: 2.5rem 1rem;
  border: ${({ theme }) => theme.surfaces.dashed};
  border-radius: 1.5rem;
  font-family: ${({ theme }) => theme.variables.monoFont};
  font-size: 0.8125rem;
  text-align: center;
  color: ${({ theme }) => theme.colors.gray11};
  ${({ theme }) => theme.surfaces.hatch}
`
