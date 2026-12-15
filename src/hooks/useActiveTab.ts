import { useRouter } from "next/router"
import { activeTabFor } from "src/constants/tabs"
import usePostQuery from "./usePostQuery"

export default function useActiveTab() {
  const router = useRouter()
  const post = usePostQuery()
  return activeTabFor(
    router.asPath,
    router.pathname === "/[slug]" && !!post?.issue
  )
}
