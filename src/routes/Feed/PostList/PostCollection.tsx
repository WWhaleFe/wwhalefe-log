import styled from "@emotion/styled"
import { useMemo } from "react"
import usePostView from "src/hooks/usePostView"
import { TPost } from "src/types"
import PostCard from "./PostCard"
import { getBentoTiles } from "./layout"

export default function PostCollection({
  posts,
  pinned = false,
}: {
  posts: TPost[]
  pinned?: boolean
}) {
  const [view] = usePostView()
  const desktop = useMemo(() => getBentoTiles(posts, 4), [posts])
  const mobile = useMemo(() => getBentoTiles(posts, 2), [posts])
  return (
    <Collection data-view={view} data-pinned={pinned}>
      {posts.map((post, index) => (
        <PostCard
          key={post.id}
          data={post}
          viewOverride={pinned && view === "bento" ? "grid" : undefined}
          tile={desktop[index]}
          mobileTile={mobile[index]}
        />
      ))}
    </Collection>
  )
}

const Collection = styled.div`
  margin: 8px 0;
  &[data-view="grid"],
  &[data-view="bento"][data-pinned="true"] {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    /* 제목 줄 수가 달라도 한 줄의 카드 높이를 맞춘다 */
    align-items: stretch;
    @media (min-width: 600px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  &[data-view="bento"][data-pinned="false"] {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: 112px;
    grid-auto-flow: dense;
    gap: 12px;
    @media (min-width: 768px) {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      grid-auto-rows: 128px;
    }
  }
  &[data-view="title"] {
    padding: 8px;
    border-radius: 20px;
    ${({ theme }) => theme.surfaces.clay}
    > a + a {
      border-top: 1px solid ${({ theme }) => theme.surfaces.hairline};
    }
  }
`
