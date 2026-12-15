import { countOpenIssues } from "src/routes/Issues/incidents"
import { dehydrate } from "@tanstack/react-query"
import { createPageQueryClient } from "src/libs/react-query"
import { queryKey } from "src/constants/queryKey"
import { getIssues } from "src/apis"
import { filterPosts } from "src/libs/utils/notion"
import { GetStaticPaths, GetStaticProps } from "next"
import { CONFIG } from "site.config"
import MetaConfig from "src/components/MetaConfig"
import {
  clientDataURL,
  getBriefingIndex,
  getBriefingDoc,
} from "src/libs/briefing/data"
import {
  briefingURL,
  koreaToday,
  latestDate,
  sourceDates,
} from "src/libs/briefing/dates"
import { BriefingPageProps } from "src/libs/briefing/types"
import Briefing from "src/routes/Briefing"

const PREBUILD_DAYS = 14

export const getStaticPaths: GetStaticPaths = async () => {
  const index = await getBriefingIndex()
  return {
    // 자주 보는 최근 14일은 배포 때 미리 만들어 첫 방문도 바로 열리게 한다
    paths: index
      ? index.sources.flatMap(({ key }) =>
          sourceDates(index, key)
            .slice(-PREBUILD_DAYS)
            .map((date) => ({ params: { source: key, date } }))
        )
      : [],
    fallback: "blocking",
  }
}
export const getStaticProps: GetStaticProps<BriefingPageProps> = async ({
  params,
}) => {
  const source = String(params?.source || "")
  const date = String(params?.date || "")
  const [index, doc] = await Promise.all([
    getBriefingIndex(),
    getBriefingDoc(source, date),
  ])
  if (
    !index ||
    !index.sources.some((s) => s.key === source) ||
    !doc ||
    doc.key !== source ||
    doc.date !== date
  )
    return { notFound: true, revalidate: 600 }
  const queryClient = createPageQueryClient()
  try {
    const issues = filterPosts(await getIssues())
    queryClient.setQueryData(queryKey.openIssueCount(), countOpenIssues(issues))
  } catch {
    // 수집본은 이슈 DB 장애 중에도 읽을 수 있어야 한다
  }
  return {
    props: {
      index,
      doc,
      today: koreaToday(),
      dataURL: clientDataURL(),
      dehydratedState: dehydrate(queryClient),
    },
    revalidate:
      date === latestDate(index, source) || date === koreaToday() ? 600 : 86400,
  }
}

export default function BriefingPage(props: BriefingPageProps) {
  const { index, doc } = props
  const source = index.sources.find((s) => s.key === doc.key)!
  const description = (doc.intro[0] || "")
    .split(/\r?\n/)[0]
    .replace(/<[^>]*>/g, "")
    .replace(
      /&(?:amp|lt|gt|quot|#39|nbsp);/g,
      (s) =>
        ({
          "&amp;": "&",
          "&lt;": "<",
          "&gt;": ">",
          "&quot;": '"',
          "&#39;": "'",
          "&nbsp;": " ",
        }[s] || s)
    )
  return (
    <>
      <MetaConfig
        title={`${source.title} ${doc.date} - ${CONFIG.blog.title}`}
        description={description}
        type="website"
        url={`${CONFIG.link}${briefingURL(doc.key, doc.date)}`}
      />
      <Briefing key={`${doc.key}/${doc.date}`} {...props} />
    </>
  )
}
