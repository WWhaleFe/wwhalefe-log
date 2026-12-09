import { BriefingIndex } from "./types"

export const koreaToday = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(
    new Date()
  )

export const sourceDates = (index: BriefingIndex, key: string) =>
  Object.keys(index.dates[key] || {}).sort()

export const latestDate = (index: BriefingIndex, key: string) =>
  sourceDates(index, key).slice(-1)[0]

// 출처가 시작되기 전 날짜에는 그 출처의 첫 수집본을 보여 준다.
export const closestDate = (
  index: BriefingIndex,
  key: string,
  date: string
) => {
  const dates = sourceDates(index, key)
  return dates.filter((d) => d <= date).slice(-1)[0] || dates[0]
}

export const briefingURL = (src: string, date: string) =>
  `/briefing/${encodeURIComponent(src)}/${encodeURIComponent(date)}`
