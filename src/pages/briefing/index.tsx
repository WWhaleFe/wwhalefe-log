import { GetStaticProps } from "next"
import { getBriefingIndex } from "src/libs/briefing/data"
import { briefingURL, latestDate } from "src/libs/briefing/dates"

export const getStaticProps: GetStaticProps = async () => {
  const index = await getBriefingIndex()
  const key = index?.sources[0]?.key
  const date = index && key ? latestDate(index, key) : undefined
  if (!key || !date) return { notFound: true, revalidate: 600 }
  return {
    redirect: { destination: briefingURL(key, date), permanent: false },
    revalidate: 600,
  }
}
export default function BriefingRedirect() {
  return null
}
