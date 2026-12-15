import { countOpenIssues } from "src/routes/Issues/incidents"
import Detail from "src/routes/Detail"
import { filterPosts } from "src/libs/utils/notion"
import { CONFIG } from "site.config"
import { NextPageWithLayout } from "../types"
import CustomError from "src/routes/Error"
import { getRecordMap, getAllPosts } from "src/apis"
import MetaConfig from "src/components/MetaConfig"
import { GetStaticProps } from "next"
import { createPageQueryClient } from "src/libs/react-query"
import { queryKey } from "src/constants/queryKey"
import { dehydrate } from "@tanstack/react-query"
import usePostQuery from "src/hooks/usePostQuery"
import { FilterPostsOptions } from "src/libs/utils/notion/filterPosts"

const filter: FilterPostsOptions = {
  acceptStatus: ["Public", "PublicOnDetail"],
  acceptType: ["Paper", "Post", "Page"],
}

export const getStaticPaths = async () => {
  const posts = await getAllPosts()
  const filteredPost = filterPosts(posts, filter)

  return {
    paths: filteredPost.map((row) => `/${row.slug}`),
    fallback: "blocking",
  }
}

export const getStaticProps: GetStaticProps = async (context) => {
  const queryClient = createPageQueryClient()
  const slug = context.params?.slug

  const posts = await getAllPosts()
  const feedPosts = filterPosts(posts.filter((post) => !post.issue))
  const issues = posts.filter((post) => post.issue)
  queryClient.setQueryData(
    queryKey.openIssueCount(),
    countOpenIssues(filterPosts(issues))
  )
  await queryClient.prefetchQuery(queryKey.posts(), () => feedPosts)

  const detailPosts = filterPosts(posts, filter)
  const postDetail = detailPosts.find((t: any) => t.slug === slug)
  if (!postDetail) {
    return { notFound: true, revalidate: CONFIG.revalidateTime }
  }
  if (postDetail.issue)
    queryClient.setQueryData(queryKey.issues(), filterPosts(issues))
  const recordMap = await getRecordMap(postDetail.id)

  await queryClient.prefetchQuery(queryKey.post(`${slug}`), () => ({
    ...postDetail,
    recordMap,
  }))

  return {
    props: {
      dehydratedState: dehydrate(queryClient),
    },
    revalidate: CONFIG.revalidateTime,
  }
}

const DetailPage: NextPageWithLayout = () => {
  const post = usePostQuery()

  if (!post) return <CustomError />

  // 썸네일이 없으면 제목으로 OG 이미지를 만든다
  const image =
    post.thumbnail ??
    `${CONFIG.ogImageGenerateURL}/${encodeURIComponent(post.title)}.png`

  const date = post.date?.start_date || post.createdTime || ""

  const meta = {
    title: post.title,
    date: new Date(date).toISOString(),
    image: image.startsWith("/") ? `${CONFIG.link}${image}` : image,
    description: post.summary || "",
    type: post.type[0],
    url: `${CONFIG.link}/${encodeURIComponent(post.slug)}`,
  }

  return (
    <>
      <MetaConfig {...meta} />
      <Detail />
    </>
  )
}

DetailPage.getLayout = (page) => {
  return <>{page}</>
}

export default DetailPage
