import { TIssue, TPost } from "src/types"
import { EXCLUDED_TAGS } from "./tags"

export const ISSUE_STATES: TIssue["state"][] = [
  "진행 중",
  "해결책 있음",
  "해결됨",
]
const normalize = (id: string) => id.replace(/-/g, "").toLowerCase()
export const postDate = (post: TPost) =>
  (post.date?.start_date || new Date(post.createdTime).toISOString()).slice(
    0,
    10
  )

export type Incident = {
  post: TPost
  lead: TPost
  linked: { post: TPost; state: TIssue["state"]; reason?: string }[]
  posts: TPost[]
  state: TIssue["state"]
  source: TIssue["source"]
  severity: TIssue["severity"]
  occurredAt: string
  resolvedAt?: string
  products: string[]
}

/** 묶음 안 이슈 글의 이름표. 기준 글(없으면 첫 이슈 글)보다 뒤에 나온 글은 「이후 글」 */
export const issueLabel = (
  posts: TPost[],
  member: TPost,
  base = posts.find((post) => post.issue?.kind === "이슈")
) =>
  base && posts.indexOf(member) > posts.indexOf(base) ? "이후 글" : "발생 글"

export function groupIncidents(posts: TPost[]): Incident[] {
  const issues = posts.filter((post) => post.issue)
  const byId = new Map(issues.map((post) => [normalize(post.id), post]))
  const edges = new Map(
    issues.map((post) => [normalize(post.id), new Set<string>()])
  )
  issues.forEach((post) =>
    (post.issue?.relatedIds ?? []).forEach((relatedId) => {
      const id = normalize(post.id),
        other = normalize(relatedId)
      if (!byId.has(other)) return
      edges.get(id)!.add(other)
      edges.get(other)!.add(id)
    })
  )
  const visited = new Set<string>()
  const incidents: Incident[] = []
  issues.forEach((candidate) => {
    const stack = [normalize(candidate.id)]
    if (visited.has(stack[0])) return
    const members: TPost[] = []
    while (stack.length) {
      const id = stack.pop()!
      if (visited.has(id)) continue
      visited.add(id)
      members.push(byId.get(id)!)
      edges.get(id)!.forEach((other) => stack.push(other))
    }
    members.sort(
      (a, b) =>
        new Date(a.date?.start_date || a.createdTime).getTime() -
          new Date(b.date?.start_date || b.createdTime).getTime() ||
        Number(a.issue!.kind === "해결편") -
          Number(b.issue!.kind === "해결편") ||
        a.id.localeCompare(b.id)
    )
    const newest = [...members].reverse()
    // 해결된 뒤 새 문제가 생기면 이슈 글이 하나 더 묶인다. 묶음은 가장 최근 문제를 따른다
    const post =
      newest.find((member) => member.issue!.kind === "이슈") || members[0]
    const reopened = members.some(
      (member) => member.issue!.kind === "이슈" && member !== post
    )
    const occurred = (reopened ? [post] : members).flatMap((member) =>
      member.issue!.occurredAt ? [member.issue!.occurredAt!.slice(0, 10)] : []
    )
    const resolvedAt = members
      .flatMap((member) =>
        member.issue?.resolvedAt ? [member.issue.resolvedAt] : []
      )
      .sort()
      .pop()
    const state =
      newest[0].issue!.kind === "해결편" ? "해결됨" : post.issue!.state
    incidents.push({
      post,
      lead: newest[0],
      linked: [],
      posts: members,
      state,
      source: post.issue!.source,
      severity: post.issue!.severity,
      occurredAt: (occurred.length
        ? occurred
        : members.map(postDate)
      ).sort()[0],
      ...(resolvedAt && state === "해결됨"
        ? { resolvedAt: resolvedAt.slice(0, 10) }
        : {}),
      products: [
        ...new Set(
          members
            .flatMap((member) => member.tags ?? [])
            .filter((tag) => !EXCLUDED_TAGS.has(tag))
        ),
      ],
    })
  })
  const owners = new Map<string, Incident>()
  incidents.forEach((incident) =>
    incident.posts.forEach((post) => owners.set(normalize(post.id), incident))
  )
  const connect = (from: Incident, to: Incident, reason?: string) => {
    const existing = from.linked.find((link) => link.post.id === to.lead.id)
    if (!existing) from.linked.push({ post: to.lead, state: to.state, reason })
    else if (reason && !existing.reason?.split(" · ").includes(reason))
      existing.reason = [existing.reason, reason].filter(Boolean).join(" · ")
  }
  incidents.forEach((incident) =>
    incident.posts.forEach((post) => {
      ;(post.issue?.linkedIds ?? []).forEach((id) => {
        const other = owners.get(normalize(id))
        if (!other || other === incident) return
        connect(incident, other, post.issue?.linkedReason)
        connect(other, incident, post.issue?.linkedReason)
      })
    })
  )
  return incidents.sort(
    (a, b) =>
      ISSUE_STATES.indexOf(a.state) - ISSUE_STATES.indexOf(b.state) ||
      b.occurredAt.localeCompare(a.occurredAt)
  )
}

export const countOpenIssues = (posts: TPost[]) =>
  groupIncidents(posts).filter((incident) => incident.state === "진행 중")
    .length
