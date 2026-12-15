import styled from "@emotion/styled"
import React, {
  ChangeEventHandler,
  CSSProperties,
  FormEvent,
  ReactNode,
  useState,
} from "react"
import usePostsQuery from "src/hooks/usePostsQuery"
import ContactCard from "src/routes/Feed/ContactCard"
import Footer from "src/routes/Feed/Footer"
import ProfileCard from "src/routes/Feed/ProfileCard"
import SearchInput from "src/routes/Feed/SearchInput"
import ServiceCard from "src/routes/Feed/ServiceCard"
import TagList from "src/routes/Feed/TagList"
import { navigateWithTransition } from "src/libs/utils/viewTransition"
import PostTitleList from "./PostTitleList"
import AllPostsList from "./AllPostsList"
import { HEADER_VEIL_HEIGHT } from "src/layouts/RootLayout/Header"

// 사이드바 제목이 헤더에 붙지 않게, 헤더 뒤 페이지 색 띠보다 조금 아래에서 멈춘다
const SIDEBAR_TOP = HEADER_VEIL_HEIGHT + 8
const RECENT_POST_COUNT = 5

type Props = {
  children: ReactNode
  showMobilePostLists?: boolean
  compactProfile?: boolean
  belowProfile?: ReactNode
  // 이슈·브리핑의 출처 줄 자리에 놓는 분류 줄
  bar?: ReactNode
  search?: {
    value: string
    onChange: ChangeEventHandler<HTMLInputElement>
  }
}

const SideSection: React.FC<{ name: string; children: ReactNode }> = ({
  name,
  children,
}) => (
  <div
    className="side"
    style={
      {
        viewTransitionName: `side-${name}`,
        viewTransitionClass: "side-section",
      } as CSSProperties
    }
  >
    {children}
  </div>
)

const BlogLayout: React.FC<Props> = ({
  children,
  showMobilePostLists = false,
  compactProfile = false,
  belowProfile,
  bar,
  search,
}) => {
  const posts = usePostsQuery()
  const [keyword, setKeyword] = useState("")

  // 메인에서는 목록이 바로 걸러지고, 글 상세에서는 Enter로 메인 검색 결과로 이동한다
  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (search) return
    navigateWithTransition(keyword ? `/?q=${encodeURIComponent(keyword)}` : "/")
  }

  const recentPosts = (
    <PostTitleList
      title="Recent Posts"
      posts={posts.slice(0, RECENT_POST_COUNT)}
      showDate
    />
  )
  const allPosts = <AllPostsList />

  return (
    <>
      {bar && <StyledBar>{bar}</StyledBar>}
      <StyledWrapper data-bar={!!bar}>
        <aside
          className="lt"
          css={{
            height: `calc(100vh - ${SIDEBAR_TOP + 10}px)`,
          }}
        >
          <SideSection name="tags">
            <form className="search" onSubmit={handleSearchSubmit}>
              <SearchInput
                hint={search ? undefined : "Enter"}
                value={search?.value ?? keyword}
                onChange={
                  search?.onChange ?? ((e) => setKeyword(e.target.value))
                }
              />
            </form>
            <TagList />
          </SideSection>
          <SideSection name="recent">{recentPosts}</SideSection>
          <SideSection name="all-posts">{allPosts}</SideSection>
        </aside>
        <div className="mid" data-main-col>
          {children}
          {showMobilePostLists && (
            <div className="mobile-lists">
              {recentPosts}
              {allPosts}
            </div>
          )}
        </div>
        <aside
          className="rt"
          css={{
            height: `calc(100vh - ${SIDEBAR_TOP + 10}px)`,
          }}
        >
          {compactProfile ? (
            <ProfileCard compact />
          ) : (
            <SideSection name="profile">
              <ProfileCard />
            </SideSection>
          )}
          {belowProfile && (
            <SideSection name="below-profile">{belowProfile}</SideSection>
          )}
          <SideSection name="service">
            <ServiceCard />
          </SideSection>
          <SideSection name="contact">
            <ContactCard />
          </SideSection>
          <div className="footer">
            <Footer />
          </div>
        </aside>
      </StyledWrapper>
    </>
  )
}

export default BlogLayout

const StyledBar = styled.div`
  padding-top: 0.5rem;
`

const StyledWrapper = styled.div`
  padding: 0.5rem 0;

  @media (min-width: 768px) {
    padding: 2rem 0;
  }
  &[data-bar="true"] {
    padding: 0.75rem 0 2rem;

    @media (min-width: 1024px) {
      padding-top: 1rem;
    }
  }

  @media (min-width: 1024px) {
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr) 200px;
    gap: 1.5rem;
  }

  @media (min-width: 1280px) {
    grid-template-columns: 250px minmax(0, 1fr) 250px;
  }

  > .lt,
  > .rt {
    display: none;
    overflow: scroll;
    position: sticky;
    padding: 0 1rem 2rem;
    margin: 0 -1rem;
    top: ${SIDEBAR_TOP}px;

    scrollbar-width: none;
    -ms-overflow-style: none;
    &::-webkit-scrollbar {
      display: none;
    }

    @media (min-width: 1024px) {
      display: block;
    }
  }

  > .lt {
    view-transition-name: sidebar-left;
  }

  > .rt {
    view-transition-name: sidebar-right;
  }

  > .mid {
    min-width: 0;

    > .search {
      margin-bottom: 0.75rem;
    }

    > .search,
    > .tags {
      display: block;

      @media (min-width: 1024px) {
        display: none;
      }
    }

    > .footer {
      padding-bottom: 2rem;
      @media (min-width: 1024px) {
        display: none;
      }
    }

    > .mobile-lists {
      margin-top: 1.5rem;

      @media (min-width: 1024px) {
        display: none;
      }
    }
  }

  /* 이슈·브리핑의 판처럼 제목을 판 안에 넣고, 안쪽 상자의 겉모양은 지운다 */
  .side {
    margin-bottom: 0.75rem;
    padding: 0.75rem;
    border-radius: 1.5rem;
    ${({ theme }) => theme.surfaces.clay}

    > *,
    [data-box] {
      margin-bottom: 0;
    }
    [data-box] {
      padding: 0;
      border: 0;
      background: none;
      box-shadow: none;
    }
    .search {
      margin-bottom: 0.75rem;
    }
    .section-title {
      margin: 0.125rem 0.25rem 0.625rem;
    }
    .top .section-title {
      margin: 0;
    }
    .section-title .label {
      font-size: 0.8125rem;
      color: ${({ theme }) => theme.colors.gray10};
    }
  }

  > .rt .footer {
    padding-top: 1rem;
  }
`
