import Link from "next/link"
import { useTheme } from "@emotion/react"
import { handleLinkClick } from "src/libs/utils/viewTransition"
import { Incident } from "./incidents"
import { ISSUE_COLORS } from "./colors"
import Highlight from "./Highlight"

export default function LinkedIssues({
  linked,
  search,
  compact = false,
}: {
  linked: Incident["linked"]
  search?: string
  compact?: boolean
}) {
  const theme = useTheme()
  if (!linked.length) return null
  return (
    <div className="linked-issues">
      <span className="linked-label">관련 이슈{compact ? ": " : ""}</span>
      {linked.map(({ post, state, reason }) => (
        <div className="linked-item" key={post.id}>
          <Link href={`/${post.slug}`} onClick={handleLinkClick}>
            <i
              style={{ background: ISSUE_COLORS[theme.scheme][state] }}
              aria-label={state}
            />
            <Highlight text={post.title} search={search} />
          </Link>
          {!compact && reason && (
            <p className="reason">
              <Highlight text={reason} search={search} />
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
