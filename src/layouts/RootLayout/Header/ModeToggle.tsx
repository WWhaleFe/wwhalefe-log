import Router from "next/router"
import { useEffect, useMemo, useRef, useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import SlidingTabs from "src/components/SlidingTabs"
import { activeTabFor, tabs, TabKey } from "src/constants/tabs"
import { queryKey } from "src/constants/queryKey"
import useActiveTab from "src/hooks/useActiveTab"
import { navigateMode } from "src/libs/utils/viewTransition"
import { PostDetail } from "src/types"

export default function ModeToggle() {
  const active = useActiveTab()
  const client = useQueryClient()
  const [selected, setSelected] = useState(active)
  const [pending, setPending] = useState(false)
  const busy = useRef(false)
  const count =
    useQuery<number>({ queryKey: queryKey.openIssueCount(), enabled: false })
      .data ?? 0
  useEffect(() => setSelected(active), [active])
  const items = useMemo(
    () =>
      tabs.map(({ key, label }) => ({
        key,
        label: (
          <>
            {label}
            {key === "issues" && count > 0 && (
              <span className="count">{count}</span>
            )}
          </>
        ),
      })),
    [count]
  )
  const select = async (key: string) => {
    if (busy.current || key === active) return
    busy.current = true
    setSelected(key as TabKey)
    setPending(true)
    let url: string = tabs.find((tab) => tab.key === key)!.href
    if (key === "briefing") {
      try {
        const saved = sessionStorage.getItem("wwhalefe-briefing-last")
        if (
          saved &&
          /^\/briefing\/[a-zA-Z0-9_-]+\/\d{4}-\d{2}-\d{2}$/.test(saved)
        )
          url = saved
      } catch {}
    }
    try {
      await navigateMode(url)
    } catch {
    } finally {
      busy.current = false
      setPending(false)
      const post = client.getQueryData<PostDetail>(
        queryKey.post(String(Router.query.slug))
      )
      setSelected(
        activeTabFor(
          Router.asPath,
          Router.pathname === "/[slug]" && !!post?.issue
        )
      )
    }
  }
  return (
    <SlidingTabs
      items={items}
      value={selected}
      onChange={select}
      label="큰 탭"
      navigation
      disabled={pending}
    />
  )
}
