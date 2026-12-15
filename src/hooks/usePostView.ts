import { useRouter } from "next/router"
import { useCallback } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { setCookie } from "cookies-next"
import { queryKey } from "src/constants/queryKey"

export const POST_VIEWS = ["large", "small", "grid", "bento", "title"] as const
export type PostView = typeof POST_VIEWS[number]

export const parsePostView = (
  value: unknown,
  fallback: PostView = "large"
): PostView =>
  POST_VIEWS.includes(value as PostView) ? (value as PostView) : fallback

export const POST_VIEW_COOKIE = "post-view"

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365

const usePostView = (): [PostView, (view: PostView) => void] => {
  const queryClient = useQueryClient()
  const issues = useRouter().pathname === "/issues"
  const key = issues ? "issueView" : "postView"
  const fallback: PostView = issues ? "small" : "large"

  const { data } = useQuery({
    queryKey: queryKey[key](),
    enabled: false,
    initialData: fallback,
  })

  const setPostView = useCallback(
    (view: PostView) => {
      setCookie(issues ? "issue-view" : POST_VIEW_COOKIE, view, {
        maxAge: COOKIE_MAX_AGE,
      })
      queryClient.setQueryData(queryKey[key](), view)
    },
    [queryClient, key, issues]
  )

  return [parsePostView(data, fallback), setPostView]
}

export default usePostView
