import styled from "@emotion/styled"
import Link from "next/link"
import { handleLinkClick } from "src/libs/utils/viewTransition"
import { Incident, issueLabel, postDate } from "./incidents"
import { ISSUE_COLORS } from "./colors"
import IssueProgress, { issueDate } from "./IssueProgress"
import IssueTags, { IssueTagControls } from "./IssueTags"
import Highlight from "./Highlight"
import LinkedIssues from "./LinkedIssues"

export default function BundleCard({
  incident,
  search,
  tagControls,
}: {
  incident: Incident
  search: string
  tagControls: IssueTagControls
}) {
  const {
    lead,
    posts,
    state,
    severity,
    source,
    occurredAt,
    resolvedAt,
    linked,
  } = incident
  const children = [...posts].reverse().filter((post) => post.id !== lead.id)
  return (
    <Card state={state} data-post-id={lead.id}>
      <div className="bundle-head">
        <div>
          <div className="meta">
            <span>{state}</span>
            {posts.length > 1 && (
              <span className="kind">
                {lead.issue?.kind === "해결편" ? "해결 글" : "최신 글"}
              </span>
            )}
            <span className="mono">
              {severity} · {source} · {issueDate(postDate(lead))}
            </span>
          </div>
          <h3>
            <Link
              className="title-link"
              href={`/${lead.slug}`}
              onClick={handleLinkClick}
            >
              <Highlight text={lead.title} search={search} />
            </Link>
          </h3>
          {lead.summary && (
            <p className="summary">
              <Highlight text={lead.summary} search={search} />
            </p>
          )}
          <IssueTags post={lead} controls={tagControls} />
        </div>
        <div className="progress">
          <IssueProgress
            state={state}
            occurredAt={occurredAt}
            resolvedAt={resolvedAt}
            variant="full"
          />
        </div>
      </div>
      {!!children.length && (
        <ul className="children">
          {children.map((post) => (
            <li key={post.id}>
              <div className="child-meta">
                <span>
                  {post.issue?.kind === "해결편"
                    ? "해결 글"
                    : issueLabel(posts, post)}
                </span>
                <time>{issueDate(postDate(post))}</time>
              </div>
              <Link href={`/${post.slug}`} onClick={handleLinkClick}>
                <Highlight text={post.title} search={search} />
              </Link>
              <IssueTags
                post={{
                  ...post,
                  tags: post.tags?.filter((tag) => !lead.tags?.includes(tag)),
                }}
                controls={tagControls}
              />
            </li>
          ))}
        </ul>
      )}
      <LinkedIssues linked={linked} search={search} />
    </Card>
  )
}
const Card = styled.article<{ state: Incident["state"] }>`
  --issue: ${({ theme, state }) => ISSUE_COLORS[theme.scheme][state]};
  position: relative;
  min-width: 0;
  border-radius: 12px;
  padding: 20px 20px 20px 24px;
  ${({ theme }) => theme.surfaces.claySoft}
  &::before {
    content: "";
    position: absolute;
    inset: 0 auto 0 0;
    width: 4px;
    border-radius: 12px 0 0 12px;
    background: var(--issue);
  }
  .bundle-head {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 208px;
    gap: 24px;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    color: var(--issue);
    font-size: 12px;
    font-weight: 600;
  }
  .kind {
    padding: 0 8px;
    line-height: 20px;
    border-radius: 999px;
    border: 1px solid ${({ theme }) => theme.surfaces.hairline};
    color: ${({ theme }) => theme.colors.gray12};
  }
  h3 {
    padding: 0;
    margin: 4px 0 0;
    font-size: calc(var(--bf-fs, 17px) * 1.06);
    line-height: 1.5;
    font-weight: 600;
  }
  .title-link::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 12px;
  }
  .title-link:focus-visible {
    outline: none;
  }
  .title-link:focus-visible::after {
    outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
    outline-offset: 2px;
  }
  .summary {
    margin: 8px 0 0;
  }
  .progress {
    align-self: center;
  }
  .children {
    list-style: none;
    padding: 0 0 0 16px;
    margin: 20px 0 0 4px;
    border-left: 1px solid ${({ theme }) => theme.surfaces.hairline};
  }
  .children li {
    position: relative;
    display: grid;
    grid-template-columns: 128px minmax(0, 1fr);
    gap: 12px;
    padding: 8px 0;
  }
  .children li::before {
    content: "";
    position: absolute;
    left: -16px;
    top: 20px;
    width: 8px;
    border-top: 1px solid ${({ theme }) => theme.surfaces.hairline};
  }
  .child-meta {
    display: flex;
    gap: 8px;
    color: ${({ theme }) => theme.colors.gray10};
    font-size: 12px;
    padding-top: 4px;
  }
  .children a,
  .linked-issues a {
    position: relative;
    z-index: 2;
  }
  a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  @media (max-width: 1400px) {
    .bundle-head {
      grid-template-columns: minmax(0, 1fr);
      gap: 16px;
    }
    .progress {
      width: min(260px, 100%);
    }
  }
  @media (max-width: 480px) {
    padding: 16px 16px 16px 20px;
    .children li {
      grid-template-columns: minmax(0, 1fr);
      gap: 4px;
    }
  }
`
