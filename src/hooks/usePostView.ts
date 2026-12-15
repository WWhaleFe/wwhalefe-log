import { useRouter } from "next/router"
import { useCallback } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { setCookie } from "cookies-next"
import { queryKey } from "src/constants/queryKey"

export const POST_VIEWS = ["large", "small", "grid", "bento", "title"] as const
export const ISSUE_VIEWS = ["bundle", ...POST_VIEWS] as const
export const ISSUE_VIEW_COOKIE = "issue-view-v2"
export type PostView = typeof ISSUE_VIEWS[number]

export const parsePostView = (
  value: unknown,
  fallback: PostView = "large",
  issues = false
): PostView =>
  (issues ? ISSUE_VIEWS : POST_VIEWS).includes(value as never)
    ? (value as PostView)
    : fallback

export const POST_VIEW_COOKIE = "post-view"

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365

const usePostView = (): [PostView, (view: PostView) => void] => {
  const queryClient = useQueryClient()
  const issues = useRouter().pathname === "/issues"
  const key = issues ? "issueView" : "postView"
  const fallback: PostView = issues ? "bundle" : "large"

  const { data } = useQuery({
    queryKey: queryKey[key](),
    enabled: false,
    initialData: fallback,
  })

  const setPostView = useCallback(
    (view: PostView) => {
      setCookie(issues ? ISSUE_VIEW_COOKIE : POST_VIEW_COOKIE, view, {
        maxAge: COOKIE_MAX_AGE,
      })
      queryClient.setQueryData(queryKey[key](), view)
    },
    [queryClient, key, issues]
  )

  return [parsePostView(data, fallback, issues), setPostView]
}

export default usePostView
