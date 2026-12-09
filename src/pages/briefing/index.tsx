import { GetServerSideProps } from "next"
import { getBriefingIndex } from "src/libs/briefing/data"
import { briefingURL, latestDate } from "src/libs/briefing/dates"

// 빌드 때 미리 만들 수 없는 이동(redirect)이라 요청 때 정하고, 결과는 CDN 에 10분 둔다
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=600")
  const index = await getBriefingIndex()
  const key = index?.sources[0]?.key
  const date = index && key ? latestDate(index, key) : undefined
  if (!key || !date) return { notFound: true }
  return {
    redirect: { destination: briefingURL(key, date), permanent: false },
  }
}
export default function BriefingRedirect() {
  return null
}
