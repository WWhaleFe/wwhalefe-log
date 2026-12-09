import { GetStaticPaths, GetStaticProps } from "next"
import { getBriefingIndex } from "src/libs/briefing/data"
import { briefingURL, latestDate } from "src/libs/briefing/dates"

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: "blocking",
})
export const getStaticProps: GetStaticProps = async ({ params }) => {
  const index = await getBriefingIndex()
  const key = String(params?.source || "")
  const date = index?.sources.some((s) => s.key === key)
    ? latestDate(index, key)
    : undefined
  if (!date) return { notFound: true, revalidate: 600 }
  return {
    redirect: { destination: briefingURL(key, date), permanent: false },
    revalidate: 600,
  }
}
export default function SourceRedirect() {
  return null
}
