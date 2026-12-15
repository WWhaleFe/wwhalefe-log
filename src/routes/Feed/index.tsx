import { useRouter } from "next/router"
import { useEffect, useState } from "react"

import SearchInput from "./SearchInput"
import CategoryBar from "./CategoryBar"
import Footer from "./Footer"
import TagList from "./TagList"
import MobileProfileCard from "./MobileProfileCard"
import PostList from "./PostList"
import PinnedPosts from "./PostList/PinnedPosts"
import BlogLayout from "src/layouts/BlogLayout"
import AllPostsList from "src/layouts/BlogLayout/AllPostsList"

type Props = {}

const Feed: React.FC<Props> = () => {
  const router = useRouter()
  const [q, setQ] = useState("")

  // 글 상세의 검색창에서 넘어온 키워드를 적용한다
  useEffect(() => {
    if (typeof router.query.q === "string") setQ(router.query.q)
  }, [router.query.q])

  return (
    <BlogLayout
      bar={<CategoryBar />}
      search={{ value: q, onChange: (e) => setQ(e.target.value) }}
    >
      <div className="search">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <MobileProfileCard />
      <PinnedPosts q={q} />
      <div className="tags">
        <TagList />
      </div>
      <PostList q={q} />
      <div className="mobile-lists">
        <AllPostsList />
      </div>
      <div className="footer">
        <Footer />
      </div>
    </BlogLayout>
  )
}

export default Feed
