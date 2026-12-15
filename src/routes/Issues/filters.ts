import { Incident, ISSUE_STATES } from "./incidents"

export type IssueFilters = {
  source: string
  states: string[]
  tags: string[]
  mode: "and" | "or"
  day: string
  from: string
  to: string
  search: string
}

export const validDay = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  )
}
export const readFilters = (
  query: Record<string, string | string[] | undefined>
): IssueFilters => {
  const read = (key: string) =>
    typeof query[key] === "string" ? (query[key] as string) : ""
  const day = validDay(read("day")) ? read("day") : ""
  const from = validDay(read("from")) ? read("from") : ""
  const to = validDay(read("to")) ? read("to") : ""
  return {
    source: ["MS", "AWS"].includes(read("source")) ? read("source") : "",
    states: [
      ...new Set(
        read("state")
          .split(",")
          .filter((state) => ISSUE_STATES.some((value) => value === state))
      ),
    ],
    tags: [...new Set(read("tag").split(",").filter(Boolean))],
    mode: read("mode") === "and" ? "and" : "or",
    day,
    from: day ? "" : from,
    to: day ? "" : to,
    search: "",
  }
}
export const incidentDates = (incident: Incident) =>
  [incident.occurredAt, incident.resolvedAt].filter(
    (date): date is string => !!date
  )

export function matchesBase(
  incident: Incident,
  filters: IssueFilters
): boolean {
  const { source, day, from, to, search } = filters
  const keyword = search.trim().toLocaleLowerCase()
  return (
    (!source || incident.source === source) &&
    incidentDates(incident).some(
      (date) =>
        (!day || date === day) && (!from || date >= from) && (!to || date <= to)
    ) &&
    (!keyword ||
      incident.posts.some((post) =>
        [
          post.title,
          post.summary,
          post.tags?.join(" "),
          post.issue?.products.join(" "),
          post.issue?.key,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase()
          .includes(keyword)
      ))
  )
}
export const hasProduct = (incident: Incident, tag: string) =>
  incident.products.includes(tag) ||
  incident.posts.some((post) => post.tags?.includes(tag))
export function matchesFilters(
  incident: Incident,
  filters: IssueFilters
): boolean {
  if (!matchesBase(incident, filters)) return false
  const conditions = [
    ...filters.states.map((state) => incident.state === state),
    ...filters.tags.map((tag) => hasProduct(incident, tag)),
  ]
  return (
    !conditions.length ||
    (filters.mode === "and"
      ? conditions.every(Boolean)
      : conditions.some(Boolean))
  )
}
export const toggleValue = (values: string[], value: string) =>
  values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value]

// 숫자는 바깥 조건만 반영하고, 비활성 여부는 선택을 더한 뒤의 실제 결과로 판단한다.
export function filterOption(
  incidents: Incident[],
  filters: IssueFilters,
  kind: "states" | "tags",
  value: string
) {
  const selected = filters[kind].includes(value)
  return {
    count: incidents.filter(
      (incident) =>
        matchesBase(incident, filters) &&
        (kind === "states"
          ? incident.state === value
          : hasProduct(incident, value))
    ).length,
    disabled:
      !selected &&
      !incidents.some((incident) =>
        matchesFilters(incident, {
          ...filters,
          [kind]: [...filters[kind], value],
        })
      ),
  }
}
