import { TPost } from "src/types"

export const ISSUE_TYPE_TAGS = [
  "서비스 장애",
  "보안 취약점",
  "업데이트 오류",
  "악용 확인",
]
export const EXCLUDED_TAGS = new Set([
  "MS Issue Alert",
  "AWS Issue Alert",
  "Resolved",
  "Security",
])

export const getIssueTags = (post: TPost): string[] => {
  const tags = [...new Set(post.tags ?? [])].filter(
    (tag) => !EXCLUDED_TAGS.has(tag)
  )
  return [
    ...ISSUE_TYPE_TAGS.filter((tag) => tags.includes(tag)),
    ...tags.filter((tag) => !ISSUE_TYPE_TAGS.includes(tag)),
  ]
}
