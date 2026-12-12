import { useCallback } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { setCookie } from "cookies-next"
import { queryKey } from "src/constants/queryKey"

export const POST_VIEWS = ["large", "small", "grid", "bento", "title"] as const
export type PostView = typeof POST_VIEWS[number]

export const parsePostView = (value: unknown): PostView =>
  POST_VIEWS.includes(value as PostView) ? (value as PostView) : "large"

export const POST_VIEW_COOKIE = "post-view"

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365

const usePostView = (): [PostView, (view: PostView) => void] => {
  const queryClient = useQueryClient()

  const { data } = useQuery({
    queryKey: queryKey.postView(),
    enabled: false,
    initialData: "large" as PostView,
  })

  const setPostView = useCallback(
    (view: PostView) => {
      setCookie(POST_VIEW_COOKIE, view, { maxAge: COOKIE_MAX_AGE })
      queryClient.setQueryData(queryKey.postView(), view)
    },
    [queryClient]
  )

  return [parsePostView(data), setPostView]
}

export default usePostView
