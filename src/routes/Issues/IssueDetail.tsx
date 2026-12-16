import styled from "@emotion/styled"
import Link from "next/link"
import { useMemo } from "react"
import useIssuesQuery from "src/hooks/useIssuesQuery"
import { handleLinkClick } from "src/libs/utils/viewTransition"
import { TPost } from "src/types"
import { groupIncidents, issueLabel } from "./incidents"
import LinkedIssues from "./LinkedIssues"
import { readingStyles } from "./styles"
import IssueProgress from "./IssueProgress"

export default function IssueDetail({ post }: { post: TPost }) {
  const issues = useIssuesQuery()
  const incident = useMemo(
    () =>
      groupIncidents([
        ...issues.filter((item) => item.id !== post.id),
        post,
      ]).find((item) => item.posts.some((member) => member.id === post.id)),
    [issues, post]
  )
  if (!incident) return null
  return (
    <Wrapper>
      <IssueProgress
        state={incident.state}
        occurredAt={incident.occurredAt}
        resolvedAt={incident.resolvedAt}
      />
      <div className="pair">
        {incident.posts
          .filter((member) => member.id !== post.id)
          .map((member) => (
            <Link
              href={`/${member.slug}`}
              key={member.id}
              onClick={handleLinkClick}
            >
              {member.issue?.kind === "해결편"
                ? "해결편"
                : issueLabel(incident.posts, member, post)}
              : {member.title} ↗
            </Link>
          ))}
      </div>
      <LinkedIssues linked={incident.linked} />
    </Wrapper>
  )
}

const Wrapper = styled.div`
  ${readingStyles}
  padding: 20px;
  margin: 0 0 24px;
  border-radius: 24px;
  ${({ theme }) => theme.surfaces.well}
  > ol {
    max-width: 420px;
    margin: 0 auto;
  }
  .pair {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    font-size: 13px;
    color: ${({ theme }) => theme.surfaces.link};
  }
  .pair:not(:empty) {
    margin-top: 16px;
  }
  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
    outline-offset: 2px;
  }
  a:hover {
    text-decoration: underline;
  }
`
