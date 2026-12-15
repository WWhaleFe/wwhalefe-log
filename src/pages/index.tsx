import { countOpenIssues } from "src/routes/Issues/incidents"
import Feed from "src/routes/Feed"
import { CONFIG } from "../../site.config"
import { NextPageWithLayout } from "../types"
import { getPosts, getIssues } from "../apis"
import MetaConfig from "src/components/MetaConfig"
import { createPageQueryClient } from "src/libs/react-query"
import { queryKey } from "src/constants/queryKey"
import { GetStaticProps } from "next"
import { dehydrate } from "@tanstack/react-query"
import { filterPosts } from "src/libs/utils/notion"

export const getStaticProps: GetStaticProps = async () => {
  const queryClient = createPageQueryClient()
  const issuesRequest = getIssues()
  const [blog, issues] = await Promise.all([getPosts(issuesRequest), issuesRequest])
  const posts = filterPosts(blog)
  queryClient.setQueryData(
    queryKey.openIssueCount(),
    countOpenIssues(filterPosts(issues))
  )
  await queryClient.prefetchQuery(queryKey.posts(), () => posts)

  return {
    props: {
      dehydratedState: dehydrate(queryClient),
    },
    revalidate: CONFIG.revalidateTime,
  }
}

const FeedPage: NextPageWithLayout = () => {
  const meta = {
    title: CONFIG.blog.title,
    description: CONFIG.blog.description,
    type: "website",
    url: CONFIG.link,
  }

  return (
    <>
      <MetaConfig {...meta} />
      <Feed />
    </>
  )
}

export default FeedPage
