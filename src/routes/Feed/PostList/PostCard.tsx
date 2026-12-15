import Link from "next/link"
import { CONFIG } from "site.config"
import { formatDate } from "src/libs/utils"
import Tag from "../../../components/Tag"
import { TPost } from "../../../types"
import Image from "next/image"
import Category from "../../../components/Category"
import styled from "@emotion/styled"
import usePostView, { PostView } from "src/hooks/usePostView"
import Tooltip from "src/components/Tooltip"
import { Tile } from "./layout"
import { handleLinkClick } from "src/libs/utils/viewTransition"

type Props = {
  data: TPost
  viewOverride?: PostView
  tile?: Tile
  mobileTile?: Tile
}

const PostCard: React.FC<Props> = ({
  data,
  viewOverride,
  tile,
  mobileTile,
}) => {
  const category = (data.category && data.category?.[0]) || undefined
  const [selectedView] = usePostView()
  const view = viewOverride || selectedView

  if (view === "title")
    return (
      <TitleRow href={`/${data.slug}`} onClick={handleLinkClick}>
        <span className="title">{data.title}</span>
        <PostDate data={data} short />
      </TitleRow>
    )

  if (view === "grid" || view === "bento")
    return (
      <CompactCard
        href={`/${data.slug}`}
        onClick={handleLinkClick}
        data-view={view}
        data-tile={`${tile?.columns || 1}x${tile?.rows || 1}`}
        data-mobile-tile={`${mobileTile?.columns || 1}x${
          mobileTile?.rows || 1
        }`}
        css={
          view === "bento"
            ? {
                gridColumn: `span ${mobileTile?.columns || 1}`,
                gridRow: `span ${mobileTile?.rows || 1}`,
                "@media (min-width: 768px)": {
                  gridColumn: `span ${tile?.columns || 1}`,
                  gridRow: `span ${tile?.rows || 1}`,
                },
              }
            : undefined
        }
      >
        <article data-post-id={data.id}>
          {data.thumbnail ? (
            <div className="thumbnail">
              <Image src={data.thumbnail} fill unoptimized alt={data.title} />
            </div>
          ) : (
            view === "grid" && <div className="empty-thumbnail" aria-hidden />
          )}
          <div className="body">
            {category && data.thumbnail && (
              <div className="category">
                <Category>{category}</Category>
              </div>
            )}
            <h2>{data.title}</h2>
            <p className="summary">{data.summary}</p>
            <PostDate data={data} />
          </div>
        </article>
      </CompactCard>
    )

  return (
    <StyledWrapper
      href={`/${data.slug}`}
      data-view={view}
      onClick={handleLinkClick}
    >
      <article data-post-id={data.id}>
        {data.thumbnail && (
          <div className="thumbnail">
            <Image
              src={data.thumbnail}
              fill
              unoptimized
              alt={data.title}
              css={{ objectFit: "cover" }}
            />
          </div>
        )}
        <div
          data-thumb={!!data.thumbnail}
          data-category={!!category}
          className="content"
        >
          {category && (
            <div className="category">
              <Category>{category}</Category>
            </div>
          )}
          <header className="top">
            <h2>{data.title}</h2>
          </header>
          <div className="date">
            <PostDate data={data} />
          </div>
          <div className="summary">
            <p>{data.summary}</p>
          </div>
          <div className="tags">
            {data.tags &&
              data.tags.map((tag: string, idx: number) => (
                <Tag key={idx}>{tag}</Tag>
              ))}
          </div>
        </div>
      </article>
    </StyledWrapper>
  )
}

export default PostCard

const StyledWrapper = styled(Link)`
  display: block;
  border-radius: 1.75rem;

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
    outline-offset: 2px;
  }

  article {
    overflow: hidden;
    position: relative;
    margin-bottom: 1rem;
    padding: 0.5rem;
    border-radius: 1.75rem;
    ${({ theme }) => theme.surfaces.clay}
    transition-property: transform, box-shadow;
    transition-timing-function: ${({ theme }) => theme.variables.easing};
    transition-duration: 200ms;

    @media (min-width: 768px) {
      margin-bottom: 1.25rem;
    }

    :hover {
      transform: translateY(-2px);
      ${({ theme }) => theme.surfaces.clayRaised}
    }

    @media (prefers-reduced-motion: reduce) {
      transition: none;
      :hover {
        transform: none;
      }
    }
    /* 썸네일은 판 안쪽에 한 겹 들어간 칸. 바깥 28 - 안쪽 여백 8 = 20 */
    > .thumbnail {
      position: relative;
      overflow: hidden;
      width: 100%;
      border-radius: 1.25rem;
      ${({ theme }) => theme.surfaces.hatch}
      aspect-ratio: 1200 / 630;
    }
    > .content {
      padding: 1rem 0.75rem 0.75rem;

      /* 썸네일이 작으면 라벨이 그림 속 제목을 가리므로 글 위에 둔다 */
      > .category {
        margin-bottom: 0.5rem;
      }
      &[data-thumb="true"][data-category="true"] {
        padding-top: 0.75rem;
      }
      > .top {
        display: flex;
        flex-direction: column;
        justify-content: space-between;

        @media (min-width: 768px) {
          flex-direction: row;
          align-items: baseline;
        }
        h2 {
          margin-bottom: 0.375rem;
          font-size: 1.125rem;
          line-height: 1.625rem;
          font-weight: 600;
          color: ${({ theme }) => theme.colors.gray12};
          cursor: pointer;

          @media (min-width: 768px) {
            font-size: 1.25rem;
            line-height: 1.75rem;
          }
        }
      }
      > .date {
        display: flex;
        margin-bottom: 0.75rem;
        gap: 0.5rem;
        align-items: center;
        .post-date {
          font-family: ${({ theme }) => theme.variables.monoFont};
          font-size: 0.75rem;
          line-height: 1rem;
          font-variant-numeric: tabular-nums;
          color: ${({ theme }) => theme.colors.gray10};
        }
      }
      > .summary {
        margin-bottom: 1rem;
        p {
          display: none;
          margin: 0;
          font-size: 0.9375rem;
          line-height: 1.625rem;
          color: ${({ theme }) => theme.colors.gray11};

          @media (min-width: 768px) {
            display: -webkit-box;
            overflow: hidden;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 3;
          }
        }
      }
      > .tags {
        display: flex;
        flex-wrap: wrap;
        width: fit-content;
        gap: 0.375rem;
      }
    }
  }

  /* 썸네일이 큰 화면에서만 라벨을 그림 왼쪽 위에 얹는다 */
  &[data-view="large"] article > .content {
    @media (min-width: 768px) {
      &[data-thumb="true"][data-category="true"] {
        padding-top: 1rem;

        > .category {
          position: absolute;
          top: 1.25rem;
          left: 1.25rem;
          z-index: 10;
          margin-bottom: 0;
        }
      }
    }
  }

  &[data-view="small"] article {
    display: flex;
    margin-bottom: 0.75rem;
    border-radius: 1.5rem;

    > .thumbnail {
      flex: 0 0 8.75rem;
      aspect-ratio: 1200 / 630;
      align-self: center;
      border-radius: 1rem;

      @media (min-width: 768px) {
        flex-basis: 13rem;
      }
    }

    > .content {
      flex: 1;
      min-width: 0;
      &,
      &[data-thumb="true"][data-category="true"] {
        padding: 0.5rem 0.75rem;
      }

      > .category {
        margin-bottom: 0.375rem;

        @media (max-width: 767px) {
          display: none;
        }
      }

      > .top h2 {
        margin-bottom: 0.25rem;
        font-size: 1rem;
        line-height: 1.5rem;
      }

      > .date {
        margin-bottom: 0.5rem;
      }

      > .summary {
        margin-bottom: 0.5rem;

        p {
          font-size: 0.875rem;
          line-height: 1.375rem;

          @media (min-width: 768px) {
            -webkit-line-clamp: 2;
          }
        }
      }
    }
  }
`

function PostDate({ data, short = false }: { data: TPost; short?: boolean }) {
  const value = data.date?.start_date || data.createdTime
  const koreanDate = (date: string) =>
    new Intl.DateTimeFormat("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "Asia/Seoul",
    }).format(new Date(date))
  const compact = new Intl.DateTimeFormat("en-GB", {
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Seoul",
  })
    .format(new Date(value))
    .split("/")
    .reverse()
    .join(".")
  return (
    <Tooltip
      hoverOnly
      content={
        <>
          <span>작성 {koreanDate(value)}</span>
          {data.updatedTime && (
            <>
              <br />
              <span>수정 {koreanDate(data.updatedTime)}</span>
            </>
          )}
        </>
      }
    >
      <time className="post-date content" dateTime={value}>
        <span className="full-date">{formatDate(value, CONFIG.lang)}</span>
        {short && <span className="short-date">{compact}</span>}
      </time>
    </Tooltip>
  )
}

const TitleRow = styled(Link)`
  display: flex;
  align-items: center;
  gap: 16px;
  height: 48px;
  padding: 0 12px;
  border-radius: 12px;
  color: ${({ theme }) => theme.colors.gray12};
  .title {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
  }
  .post-date {
    flex-shrink: 0;
    font-family: ${({ theme }) => theme.variables.monoFont};
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: ${({ theme }) => theme.colors.gray10};
  }
  .full-date {
    display: none;
  }
  @media (min-width: 768px) {
    height: 44px;
    .full-date {
      display: inline;
    }
    .short-date {
      display: none;
    }
  }
  &:hover {
    ${({ theme }) => theme.surfaces.hover}
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
    outline-offset: 2px;
  }
`

const CompactCard = styled(Link)`
  display: block;
  min-width: 0;
  min-height: 0;
  border-radius: 20px;
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
    outline-offset: 2px;
  }
  article {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    padding: 8px;
    border-radius: 20px;
    ${({ theme }) => theme.surfaces.clay}
    transition: transform 200ms ${({ theme }) => theme.variables.easing};
  }
  &:hover article {
    transform: translateY(-2px);
  }
  .thumbnail {
    position: relative;
    flex-shrink: 0;
    aspect-ratio: 1200 / 630;
    overflow: hidden;
    border-radius: 12px;
  }
  .thumbnail img {
    object-fit: cover;
  }
  .empty-thumbnail {
    height: 16px;
    border-radius: 12px;
    ${({ theme }) => theme.surfaces.hatch}
  }
  .body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 0;
    min-width: 0;
    padding: 12px 8px 8px;
    flex: 1;
  }
  .category {
    font-size: 12px;
  }
  h2 {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    margin: 0;
    font-size: 16px;
    line-height: 24px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.gray12};
  }
  .summary {
    display: none;
    margin: 0;
    font-size: 13px;
    line-height: 20px;
    color: ${({ theme }) => theme.colors.gray11};
  }
  .post-date {
    flex-shrink: 0;
    margin-top: auto;
    font: 12px/16px ${({ theme }) => theme.variables.monoFont};
    font-variant-numeric: tabular-nums;
    color: ${({ theme }) => theme.colors.gray10};
  }
  &[data-view="bento"] {
    .category {
      display: none;
    }
    .thumbnail {
      flex: 1;
      min-height: 0;
      aspect-ratio: auto;
    }
    .thumbnail img {
      object-position: left center;
    }
    .body {
      flex: 0 0 auto;
      padding: 8px;
      gap: 4px;
    }
    h2 {
      font-size: 14px;
      line-height: 20px;
    }
    .summary {
      overflow: hidden;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }
    @media (max-width: 767px) {
      &[data-mobile-tile="2x2"] .summary {
        display: -webkit-box;
      }
      /* 작은 칸도 썸네일을 위에 작게 두고, 제목 두 줄만 남긴다 */
      &[data-mobile-tile="1x1"] {
        .body {
          padding: 4px 4px 0;
        }
        .post-date {
          display: none;
        }
      }
      &[data-mobile-tile="2x1"] {
        article {
          flex-direction: row;
        }
        .thumbnail {
          flex: 0 0 32%;
        }
        .body {
          flex: 1;
        }
      }
    }
    @media (min-width: 768px) {
      &[data-tile="2x2"] .summary {
        display: -webkit-box;
      }
      &[data-tile="1x1"] {
        .body {
          padding: 4px 4px 0;
        }
        .post-date {
          display: none;
        }
      }
      &[data-tile="2x1"],
      &[data-tile="3x1"] {
        article {
          flex-direction: row;
        }
        .thumbnail {
          flex: 0 0 32%;
        }
        .body {
          flex: 1;
        }
      }
      /* 가로 띠는 왼쪽에 썸네일을 원래 비율로 두고 오른쪽에 글을 놓는다 */
      &[data-tile="4x1"] {
        article {
          flex-direction: row;
        }
        .thumbnail {
          flex: 0 0 auto;
          height: 100%;
          aspect-ratio: 1200 / 630;
        }
        .body {
          flex: 1;
        }
        .summary {
          display: -webkit-box;
          -webkit-line-clamp: 1;
        }
        h2 {
          -webkit-line-clamp: 1;
        }
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    article {
      transition: none;
    }
    &:hover article {
      transform: none;
    }
  }
`
