import styled from "@emotion/styled"
import { useRouter } from "next/router"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import SlidingTabs from "src/components/SlidingTabs"
import useIssuesQuery from "src/hooks/useIssuesQuery"
import usePostView from "src/hooks/usePostView"
import { filterPosts } from "src/libs/utils/notion"
import { handleLinkClick } from "src/libs/utils/viewTransition"
import { MdSearch } from "react-icons/md"
import IncidentCard, { getIncidentTile } from "./IncidentCard"
import { groupIncidents, Incident, ISSUE_STATES } from "./incidents"
import { ISSUE_COLORS } from "./colors"
import { useTheme } from "@emotion/react"

export default function Issues() {
  const router = useRouter()
  const theme = useTheme()
  const issues = useIssuesQuery()
  const [view] = usePostView()
  const incidents = useMemo(() => groupIncidents(filterPosts(issues)), [issues])
  const [search, setSearch] = useState("")
  // 오늘 날짜로 정하면 달이 바뀔 때 미리 만든 HTML 과 어긋난다
  const [month, setMonth] = useState(
    () =>
      incidents
        .map((incident) => incident.occurredAt.slice(0, 7))
        .sort()
        .pop() ?? "2026-12"
  )
  const read = (key: string) =>
    typeof router.query[key] === "string" ? (router.query[key] as string) : ""
  const source = read("source"),
    state = read("state"),
    tag = read("tag"),
    day = read("day")
  useEffect(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) setMonth(day.slice(0, 7))
  }, [day])
  const matches = (incident: Incident, skip?: string) =>
    (skip === "source" || !source || incident.source === source) &&
    (skip === "state" || !state || incident.state === state) &&
    (skip === "tag" ||
      !tag ||
      incident.products.includes(tag) ||
      incident.posts.some((post) => post.tags?.includes(tag))) &&
    (skip === "day" || !day || incident.occurredAt === day) &&
    (!search.trim() ||
      incident.posts.some((post) =>
        `${post.title} ${post.summary || ""} ${post.tags?.join(" ") || ""} ${
          post.issue?.products.join(" ") || ""
        }`
          .toLocaleLowerCase()
          .includes(search.trim().toLocaleLowerCase())
      ))
  const filtered = incidents.filter((incident) => matches(incident))
  const update = (key: string, value: string) => {
    const query = { ...router.query }
    if (key === "source") {
      delete query.state
      delete query.tag
      delete query.day
    }
    if (value) query[key] = value
    else delete query[key]
    router.replace({ pathname: "/issues", query }, undefined, {
      shallow: true,
      scroll: false,
    })
  }
  const clear = () => {
    setSearch("")
    router.replace("/issues", undefined, { shallow: true, scroll: false })
  }
  const sourceItems = useMemo(
    () => [
      {
        key: "",
        label: (
          <>
            전체 <span className="count">{incidents.length}</span>
          </>
        ),
      },
      ...["MS", "AWS"].map((key) => ({
        key,
        label: (
          <>
            {key}{" "}
            <span className="count">
              {incidents.filter((incident) => incident.source === key).length}
            </span>
          </>
        ),
      })),
    ],
    [incidents]
  )
  const products = [
    ...new Set(
      incidents
        .filter((incident) => !source || incident.source === source)
        .flatMap((incident) => incident.products)
    ),
  ].sort()
  const [year, monthNumber] = month.split("-").map(Number)
  const firstWeekday = new Date(year, monthNumber - 1, 1).getDay()
  const days = new Date(year, monthNumber, 0).getDate()
  const shiftMonth = (delta: number) => {
    const date = new Date(year, monthNumber - 1 + delta, 1)
    setMonth(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    )
  }

  return (
    <Wrapper>
      <div className="strip">
        <SlidingTabs
          className="sources"
          items={sourceItems}
          value={source}
          onChange={(key) => update("source", key)}
          label="이슈 출처"
        />
        <label className="find">
          <MdSearch aria-hidden />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="이슈·제품 찾기"
            aria-label="이슈 검색"
          />
        </label>
      </div>
      <div className="cols">
        <aside className="lt">
          <div className="panel states">
            <h3>진행 상태</h3>
            <div className="state-list">
              {["", ...ISSUE_STATES].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={state === value}
                  onClick={() => update("state", state === value ? "" : value)}
                >
                  <i
                    style={{
                      background: value
                        ? ISSUE_COLORS[theme.scheme][value as Incident["state"]]
                        : theme.colors.gray9,
                    }}
                  />
                  {value || "전체"}
                  <span className="mono">
                    {
                      incidents.filter(
                        (incident) =>
                          matches(incident, "state") &&
                          (!value || incident.state === value)
                      ).length
                    }
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="panel products">
            <h3>제품</h3>
            <div className="chips">
              {products.map((product) => (
                <button
                  key={product}
                  type="button"
                  aria-pressed={tag === product}
                  onClick={() => update("tag", tag === product ? "" : product)}
                >
                  {product}
                  <span className="mono">
                    {
                      incidents.filter(
                        (incident) =>
                          matches(incident, "tag") &&
                          incident.products.includes(product)
                      ).length
                    }
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>
        <div className="mid panel" data-main-col>
          <div className="heading">
            <h1>이슈 알림</h1>
            <span className="mono">
              {filtered.length}건 · 글{" "}
              {filtered.reduce(
                (count, incident) => count + incident.posts.length,
                0
              )}
              편
            </span>
          </div>
          {(source || state || tag || day || search) && (
            <div className="conditions">
              <span>
                {[source, state, tag, day].filter(Boolean).join(" · ")}
              </span>
              <button type="button" onClick={clear}>
                조건 지우기
              </button>
            </div>
          )}
          <div aria-live="polite">
            {ISSUE_STATES.map((value) => {
              const group = filtered.filter(
                (incident) => incident.state === value
              )
              if (!group.length) return null
              return (
                <section key={value}>
                  <h2 className="group-title">
                    <i
                      style={{ background: ISSUE_COLORS[theme.scheme][value] }}
                    />
                    {value}
                    <span className="mono">{group.length}</span>
                  </h2>
                  <div className="collection" data-view={view}>
                    {group.map((incident, index) => (
                      <IncidentCard
                        key={incident.post.id}
                        incident={incident}
                        view={view}
                        tile={getIncidentTile(index, group.length)}
                      />
                    ))}
                  </div>
                </section>
              )
            })}
            {!filtered.length && (
              <div className="empty">
                조건에 맞는 이슈가 없습니다.
                <br />
                <button type="button" onClick={clear}>
                  조건 지우기
                </button>
              </div>
            )}
          </div>
        </div>
        <aside className="rt">
          <div className="panel">
            <div className="calendar-heading">
              <h3>
                {year}년 {monthNumber}월
              </h3>
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="이전 달"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="다음 달"
              >
                ›
              </button>
            </div>
            <div className="calendar">
              {Array.from("일월화수목금토").map((label) => (
                <span key={label}>{label}</span>
              ))}
              {Array.from({ length: firstWeekday }, (_, index) => (
                <span key={`blank${index}`} />
              ))}
              {Array.from({ length: days }, (_, index) => {
                const date = `${month}-${String(index + 1).padStart(2, "0")}`
                const events = incidents.filter(
                  (incident) =>
                    matches(incident, "day") && incident.occurredAt === date
                )
                return events.length ? (
                  <button
                    type="button"
                    key={date}
                    aria-pressed={day === date}
                    aria-label={`${year}년 ${monthNumber}월 ${
                      index + 1
                    }일 이슈 ${events.length}건`}
                    onClick={() => update("day", day === date ? "" : date)}
                  >
                    {index + 1}
                    <i
                      style={{
                        background: ISSUE_COLORS[theme.scheme][events[0].state],
                      }}
                    />
                  </button>
                ) : (
                  <span key={date}>{index + 1}</span>
                )
              })}
            </div>
            <p className="note">점이 있는 날에 이슈가 발생했습니다</p>
          </div>
          <div className="panel briefing-links">
            <h3>매일 수집본</h3>
            <Link href="/briefing/ms" onClick={handleLinkClick}>
              MS 이슈 체크 <span aria-hidden="true">↗</span>
            </Link>
            <Link href="/briefing/aws" onClick={handleLinkClick}>
              AWS 이슈 체크 <span aria-hidden="true">↗</span>
            </Link>
            <p className="note">매일 모은 소식은 브리핑에서 볼 수 있습니다</p>
          </div>
        </aside>
      </div>
    </Wrapper>
  )
}

const Wrapper = styled.div`
  padding: 12px 0 64px;
  color: ${({ theme }) => theme.colors.gray12};
  font-size: 14px;
  button,
  input {
    font: inherit;
  }
  button:focus-visible,
  input:focus-visible,
  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
    outline-offset: 2px;
  }
  .mono {
    font: 12px/18px ${({ theme }) => theme.variables.monoFont};
    color: ${({ theme }) => theme.colors.gray10};
  }
  .strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 5px;
    border-radius: 24px;
    view-transition-name: src-bar;
    ${({ theme }) => theme.surfaces.clay}
  }
  .sources > button,
  .sources .ind > span {
    height: 34px;
    padding: 0 14px;
    font-size: 15px;
    font-weight: 600;
  }
  .sources .ind > span {
    padding: 0;
  }
  .find {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 40px;
    padding: 0 16px;
    width: 320px;
    border-radius: 999px;
    color: ${({ theme }) => theme.colors.gray10};
    ${({ theme }) => theme.surfaces.well}
  }
  .find svg {
    flex-shrink: 0;
    font-size: 18px;
  }
  .find input {
    width: 100%;
    min-width: 0;
    color: ${({ theme }) => theme.colors.gray12};
    background: none;
    border: 0;
    outline: 0;
    font-size: 14px;
  }
  .cols {
    display: grid;
    grid-template-columns: 250px minmax(0, 1fr) 250px;
    gap: 24px;
    align-items: start;
    padding-top: 12px;
  }
  .lt,
  .rt {
    display: grid;
    gap: 12px;
  }
  .lt {
    view-transition-name: sidebar-left;
  }
  .rt {
    view-transition-name: sidebar-right;
  }
  .panel {
    padding: 12px;
    border-radius: 24px;
    ${({ theme }) => theme.surfaces.clay}
  }
  .panel h3 {
    font-size: 13px;
    font-weight: 600;
    padding: 4px 4px 8px;
    color: ${({ theme }) => theme.colors.gray11};
  }
  .state-list button {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    box-sizing: border-box;
    height: 40px;
    padding: 0 12px;
    border-radius: 12px;
    color: ${({ theme }) => theme.colors.gray11};
    font-weight: 500;
  }
  .state-list .mono {
    margin-left: auto;
  }
  i {
    display: inline-block;
    flex-shrink: 0;
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .state-list button:hover,
  .briefing-links a:hover {
    ${({ theme }) => theme.surfaces.hover}
  }
  .state-list button[aria-pressed="true"] {
    ${({ theme }) => theme.surfaces.claySoft} color: ${({ theme }) =>
      theme.colors.gray12};
    font-weight: 600;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chips button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 30px;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 13px;
    ${({ theme }) => theme.surfaces.claySoft}
  }
  .chips button[aria-pressed="true"] {
    ${({ theme }) => theme.surfaces.activePill} .mono {
      color: inherit;
    }
  }
  .mid {
    min-width: 0;
    padding: 24px 12px 12px;
  }
  .heading {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 12px;
    padding: 0 16px 16px;
  }
  .heading h1 {
    font-size: 24px;
    line-height: 32px;
    font-weight: 700;
  }
  .heading .mono {
    margin-left: auto;
  }
  .conditions {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    padding: 0 16px 12px;
    font-size: 13px;
    color: ${({ theme }) => theme.colors.gray11};
  }
  .conditions button,
  .empty button {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .group-title {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 20px 16px 10px;
    font-size: 15px;
    font-weight: 600;
    border-top: 1px solid ${({ theme }) => theme.surfaces.hairline};
  }
  section + section {
    margin-top: 20px;
  }
  .collection {
    display: grid;
    gap: 8px;
  }
  .collection[data-view="grid"] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .collection[data-view="bento"] {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: 166px;
    grid-auto-flow: dense;
    gap: 12px;
  }
  .collection[data-view="title"] {
    gap: 2px;
  }
  .calendar-heading {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .calendar-heading h3 {
    flex: 1;
  }
  .calendar-heading button {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border-radius: 50%;
    ${({ theme }) => theme.surfaces.claySoft}
  }
  .calendar {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    text-align: center;
    font: 12px/32px ${({ theme }) => theme.variables.monoFont};
    color: ${({ theme }) => theme.colors.gray10};
  }
  .calendar button,
  .calendar > span {
    position: relative;
    height: 32px;
    text-align: center;
    font-size: 12px;
  }
  .calendar button {
    border-radius: 50%;
    color: ${({ theme }) => theme.colors.gray12};
  }
  .calendar button:hover {
    ${({ theme }) => theme.surfaces.hover}
  }
  .calendar button[aria-pressed="true"] {
    ${({ theme }) => theme.surfaces.activePill}
  }
  .calendar i {
    position: absolute;
    left: calc(50% - 2px);
    bottom: 2px;
    width: 4px;
    height: 4px;
  }
  .note {
    font-size: 12px;
    line-height: 18px;
    padding: 8px 4px 0;
    margin: 0;
    color: ${({ theme }) => theme.colors.gray10};
  }
  .briefing-links a {
    display: flex;
    justify-content: space-between;
    padding: 10px 12px;
    border-radius: 12px;
  }
  .empty {
    padding: 48px 16px;
    text-align: center;
    color: ${({ theme }) => theme.colors.gray11};
    line-height: 2;
  }
  @media (max-width: 1180px) {
    .cols {
      grid-template-columns: 210px minmax(0, 1fr);
    }
    .rt {
      display: none;
    }
    .collection article[data-view="small"] {
      grid-template-columns: minmax(0, 1fr);
      .progress {
        max-width: 260px;
      }
    }
  }
  @media (max-width: 767px) {
    .strip {
      flex-direction: column;
      align-items: stretch;
      gap: 6px;
    }
    .sources {
      display: flex;
      > button {
        flex: 1;
        height: 38px;
        padding: 0 4px;
        font-size: 13px;
      }
    }
    .find {
      width: 100%;
    }
    .cols {
      display: block;
      padding-top: 8px;
    }
    .lt {
      margin-bottom: 8px;
      .products,
      h3 {
        display: none;
      }
    }
    .state-list {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2px;
    }
    .mid {
      padding: 16px 8px 8px;
    }
    .heading {
      padding: 0 8px 12px;
    }
    .group-title {
      padding: 16px 8px 10px;
    }
    .collection[data-view="grid"] {
      grid-template-columns: minmax(0, 1fr);
    }
    .collection[data-view="bento"] {
      grid-template-columns: minmax(0, 1fr);
      grid-auto-rows: auto;
    }
  }
`
