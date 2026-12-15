import { useQuery } from "@tanstack/react-query"
import { queryKey } from "src/constants/queryKey"
import { TPosts } from "src/types"

export default function useIssuesQuery() {
  return (
    useQuery<TPosts>({ queryKey: queryKey.issues(), enabled: false }).data ?? []
  )
}
