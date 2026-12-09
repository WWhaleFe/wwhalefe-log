export type BriefingSource = {
  key: string
  tab: string
  title: string
  unit: string
  risk: boolean
  tiles: "sections" | "summary"
}
export type BriefingIndex = {
  updated: string
  sources: BriefingSource[]
  dates: Record<string, Record<string, number>>
}
export type BriefingLink = { text: string; url: string; src?: string }
export type BriefingCard = {
  t: "card"
  title: string
  kind?: string
  svc?: string
  date?: string
  orig?: string
  body?: string
  fields: [string, string][]
  notes: string[]
  links: BriefingLink[]
  wantBody?: boolean
  // 이 소식이 속한 요약 칸 번호(게시 단계 규칙으로 붙음)
  f?: number[]
}
export type BriefingBlock =
  | BriefingCard
  | ({ t: "link" } & BriefingLink)
  | { t: "sub"; text: string; minor?: boolean }
  | { t: "note"; html: string }
  | { t: "details"; summary: string; blocks: BriefingBlock[] }
export type BriefingDoc = {
  key: string
  title: string
  date: string
  time: string
  intro: string[]
  summary: {
    label: string
    n: number
    extra?: string
    alert?: boolean
    filter?: boolean
  }[]
  sections: { name: string; count: number; blocks: BriefingBlock[] }[]
  keywords: { text: string; n: number }[]
}
export type BriefingProps = { index: BriefingIndex; doc: BriefingDoc }
export type BriefingPageProps = BriefingProps & {
  today: string
  dataURL: string | null
}
