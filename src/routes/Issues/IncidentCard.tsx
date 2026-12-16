import styled from "@emotion/styled"
import Link from "next/link"
import Image from "next/image"
import { CSSProperties } from "react"
import { PostView } from "src/hooks/usePostView"
import { handleLinkClick } from "src/libs/utils/viewTransition"
import { TIssue } from "src/types"
import { ISSUE_COLORS } from "./colors"
import { Incident, issueLabel } from "./incidents"
import IssueProgress, { issueDate } from "./IssueProgress"

import IssueTags, { IssueTagControls } from "./IssueTags"
import Highlight from "./Highlight"
import LinkedIssues from "./LinkedIssues"

type Tile = { columns: number; rows: number }

type Props = {
  incident: Incident
  view: PostView
  tile: Tile
  search?: string
  tagControls: IssueTagControls
}

// 묶음마다 2~4건뿐이라 블로그 배치를 쓰면 모두 한 줄짜리가 된다.
// 세 건씩 큰 타일 하나와 작은 타일 둘로 놓고, 남는 한두 건은 줄을 꽉 채운다
export const getIncidentTile = (index: number, total: number): Tile => {
  const left = total - Math.floor(index / 3) * 3
  if (left === 1) return { columns: 4, rows: 1 }
  return { columns: 2, rows: left === 2 || index % 3 === 0 ? 2 : 1 }
}

export default function IncidentCard({
  incident,
  view,
  tile,
  search,
  tagControls,
}: Props) {
  const { post, state, severity, source, occurredAt, resolvedAt, posts } =
    incident
  const hasThumbnail =
    view === "large" || view === "grid" || (view === "bento" && tile.rows === 2)
  return (
    <Card
      state={state}
      data-view={view}
      data-post-id={post.id}
      style={
        {
          "--cols": tile.columns,
          "--rows": tile.rows,
        } as CSSProperties
      }
    >
      {hasThumbnail && (
        <div className="thumbnail">
          {post.thumbnail ? (
            <Image
              src={post.thumbnail}
              alt=""
              fill
              unoptimized
              sizes="(max-width: 767px) 100vw, 50vw"
            />
          ) : (
            <div className="placeholder" />
          )}
        </div>
      )}
      <div className="body">
        <div className="meta">
          <i className="dot" />
          <span>{state}</span>
          <span className="mono">
            {severity} · {source} · {issueDate(occurredAt)} 발생
          </span>
        </div>
        <h2>
          <Link
            href={`/${post.slug}`}
            onClick={handleLinkClick}
            className="title-link"
          >
            <Highlight text={post.title} search={search} />
          </Link>
        </h2>
        {(view === "small" || view === "large") && (
          <p className="summary">
            <Highlight text={post.summary} search={search} />
          </p>
        )}
        {view !== "title" && posts.length > 1 && (
          <div className="pair">
            {posts.map((member) => (
              <Link
                key={member.id}
                href={`/${member.slug}`}
                onClick={handleLinkClick}
              >
                {member.issue?.kind === "해결편"
                  ? "해결 글"
                  : issueLabel(posts, member)}{" "}
                ↗
              </Link>
            ))}
          </div>
        )}
        {(view === "small" || view === "large") && (
          <LinkedIssues linked={incident.linked} search={search} compact />
        )}
        {(view === "small" || view === "large" || view === "grid") && (
          <IssueTags post={post} controls={tagControls} />
        )}
      </div>
      <div className="progress">
        <IssueProgress
          state={state}
          occurredAt={occurredAt}
          resolvedAt={resolvedAt}
          variant={
            view === "title"
              ? "dots"
              : view === "grid" || view === "bento"
              ? "compact"
              : "full"
          }
        />
      </div>
      {view === "title" && (
        <time className="occurred mono">{issueDate(occurredAt)}</time>
      )}
    </Card>
  )
}

const Card = styled.article<{ state: TIssue["state"] }>`
  --issue: ${({ theme, state }) => ISSUE_COLORS[theme.scheme][state]};
  position: relative;
  min-width: 0;
  border-radius: 12px;
  ${({ theme }) => theme.surfaces.claySoft}
  display: grid;
  gap: 16px;
  padding: 16px 20px 16px 24px;
  &::before {
    content: "";
    position: absolute;
    inset: 0 auto 0 0;
    width: 4px;
    background: var(--issue);
    border-radius: 12px 0 0 12px;
  }
  .body {
    min-width: 0;
  }
  .meta {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
    font-size: 13px;
    font-weight: 600;
    color: var(--issue);
  }
  .dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    background: var(--issue);
    border-radius: 50%;
    flex-shrink: 0;
  }
  .mono {
    font: 12px/18px ${({ theme }) => theme.variables.monoFont};
    color: ${({ theme }) => theme.colors.gray10};
  }
  h2 {
    font-size: calc(var(--bf-fs, 17px) * 1.05);
    line-height: 1.5;
    font-weight: 600;
    margin: 4px 0 0;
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
  p {
    font-size: 14px;
    line-height: 22px;
    color: ${({ theme }) => theme.colors.gray11};
    margin: 4px 0 0;
  }
  .pair {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    margin-top: 10px;
    font-size: 13px;
    color: ${({ theme }) => theme.surfaces.link};
  }
  .pair a {
    position: relative;
    z-index: 2;
  }
  .pair a:hover {
    text-decoration: underline;
  }
  .progress {
    align-self: center;
  }
  .thumbnail {
    position: relative;
    overflow: hidden;
    width: 100%;
    aspect-ratio: 1200 / 630;
    border-radius: 12px;
  }
  .thumbnail img {
    object-fit: cover;
  }
  .placeholder {
    height: 100%;
    ${({ theme }) => theme.surfaces.hatch}
  }
  &[data-view="small"] {
    grid-template-columns: minmax(0, 1fr) 208px;
    gap: 16px 32px;
  }
  &[data-view="large"] {
    .progress {
      padding: 8px 16px;
    }
  }
  &[data-view="grid"] {
    padding: 8px;
    .body,
    .progress {
      padding: 0 8px 8px;
    }
  }
  &[data-view="bento"] {
    grid-column: span var(--cols);
    grid-row: span var(--rows);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 12px 12px 12px 16px;
    gap: 8px;
    overflow: hidden;
    .thumbnail {
      flex: 1;
      min-height: 24px;
      aspect-ratio: auto;
    }
    .body {
      width: 100%;
    }
    .meta {
      font-size: 12px;
      .mono {
        display: none;
      }
    }
    h2 {
      font-size: calc(var(--bf-fs, 17px) * 0.85);
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .progress {
      width: 100%;
    }
    .pair {
      display: none;
    }
  }
  &[data-view="title"] {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    &::before {
      display: none;
    }
    .body {
      display: contents;
    }
    .meta {
      .mono,
      span {
        display: none;
      }
    }
    h2 {
      flex: 1;
      margin: 0;
      font-size: calc(var(--bf-fs, 17px) * 0.85);
      line-height: 1.5;
    }
    .progress {
      flex: 0 0 80px;
    }
    .occurred {
      min-width: 64px;
      text-align: right;
      white-space: nowrap;
    }
  }
  @media (max-width: 767px) {
    &[data-view="small"] {
      grid-template-columns: minmax(0, 1fr);
      padding: 16px 20px;
      .progress {
        width: min(260px, 100%);
        padding-top: 8px;
      }
    }
    &[data-view="bento"] {
      grid-column: 1 / -1;
      grid-row: auto;
      .thumbnail {
        flex: none;
        aspect-ratio: 1200 / 630;
      }
    }
    &[data-view="title"] {
      gap: 8px;
      .progress {
        flex-basis: 64px;
      }
      .occurred {
        font-size: 12px;
      }
    }
  }
`
