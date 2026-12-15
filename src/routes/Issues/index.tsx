import { useTheme } from "@emotion/react"
import { useRouter } from "next/router"
import Link from "next/link"
import { CSSProperties, useEffect, useMemo, useRef, useState } from "react"
import { FiArrowUp, FiCalendar, FiSearch, FiSliders, FiX } from "react-icons/fi"
import { MdFilterList } from "react-icons/md"
import SlidingTabs from "src/components/SlidingTabs"
import useIssuesQuery from "src/hooks/useIssuesQuery"
import usePostView from "src/hooks/usePostView"
import { filterPosts } from "src/libs/utils/notion"
import { handleLinkClick } from "src/libs/utils/viewTransition"
import { isoOf } from "../Briefing/render"
import IncidentCard, { getIncidentTile } from "./IncidentCard"
import BundleCard from "./BundleCard"
import { groupIncidents, ISSUE_STATES } from "./incidents"
import { EXCLUDED_TAGS, ISSUE_TYPE_TAGS } from "./tags"
import { ISSUE_COLORS } from "./colors"
import {
  IssueFilters,
  matchesFilters,
  nextFilter,
  readFilters,
  toggleValue,
} from "./filters"
import FilterMode from "src/components/FilterMode"
import FilterControls from "./FilterControls"
import IssueCalendar from "./IssueCalendar"
import RangeDialog from "./RangeDialog"
import ViewSettings, { useIssuePreferences } from "./ViewSettings"
import IssueSheet from "./IssueSheet"
import { Wrapper } from "./styles"

const sheetTabs = [
  { key: "filters", label: "필터" },
  { key: "date", label: "날짜" },
  { key: "view", label: "보기 설정" },
]
export default function Issues() {
  const router = useRouter()
  const theme = useTheme()
  const issues = useIssuesQuery()
  const [view] = usePostView()
  const incidents = useMemo(() => groupIncidents(filterPosts(issues)), [issues])
  const [search, setSearch] = useState("")
  const filters = { ...readFilters(router.query), search }
  const [today, setToday] = useState("")
  const [month, setMonth] = useState(
    () =>
      incidents
        .map((incident) => incident.occurredAt.slice(0, 7))
        .sort()
        .pop() || "2026-12"
  )
  const [scrolled, setScrolled] = useState(false)
  const [collapsedHeight, setCollapsedHeight] = useState(0)
  const [sheet, setSheet] = useState("")
  const [rangeOpen, setRangeOpen] = useState(false)
  const searchInput = useRef<HTMLInputElement>(null)
  const heading = useRef<HTMLDivElement>(null)
  const collapsedHeader = useRef<HTMLDivElement>(null)
  const preferences = useIssuePreferences()
  useEffect(() => {
    const date = new Date()
    const value = isoOf(date.getFullYear(), date.getMonth(), date.getDate())
    setToday(value)
    // 오늘과 브라우저 상태는 마운트 뒤에만 읽는다.
    const scroll = () =>
      setScrolled((heading.current?.getBoundingClientRect().bottom || 0) < 76)
    scroll()
    window.addEventListener("scroll", scroll, { passive: true })
    window.addEventListener("resize", scroll)
    return () => {
      window.removeEventListener("scroll", scroll)
      window.removeEventListener("resize", scroll)
    }
  }, [])
  useEffect(() => {
    const element = collapsedHeader.current
    if (!element) return
    const measure = () =>
      setCollapsedHeight(element.getBoundingClientRect().height)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const date = filters.day || filters.from
    if (date) setMonth(date.slice(0, 7))
  }, [filters.day, filters.from])
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      const typing =
        target.matches("input, textarea, select") || target.isContentEditable
      if (
        event.key === "/" &&
        !typing &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !document.querySelector("dialog[open]")
      ) {
        event.preventDefault()
        searchInput.current?.focus()
      }
      if (event.key === "Escape" && target === searchInput.current) {
        event.preventDefault()
        setSearch("")
      }
    }
    document.addEventListener("keydown", keydown)
    return () => document.removeEventListener("keydown", keydown)
  }, [])
  const update = (patch: Partial<IssueFilters>) => {
    const next = { ...filters, ...patch }
    const query = { ...router.query }
    const values: Record<string, string> = {
      source: next.source,
      state: next.states.join(","),
      tag: next.tags.join(","),
      exclude: next.excludes.join(","),
      mode: next.mode === "and" ? "and" : "",
      day: next.day,
      from: next.from,
      to: next.to,
    }
    Object.entries(values).forEach(([key, value]) => {
      if (value) query[key] = value
      else delete query[key]
    })
    void router.replace({ pathname: "/issues", query }, undefined, {
      shallow: true,
      scroll: false,
    })
  }
  const filtered = incidents.filter((incident) =>
    matchesFilters(incident, filters)
  )
  const active = !!(
    filters.states.length ||
    filters.tags.length ||
    filters.excludes.length ||
    filters.day ||
    filters.from ||
    filters.to ||
    search ||
    filters.mode === "and"
  )
  const clear = () => {
    setSearch("")
    update({
      states: [],
      tags: [],
      excludes: [],
      mode: "or",
      day: "",
      from: "",
      to: "",
    })
  }
  const top = () =>
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    })
  const products = [
    ...new Set([
      ...incidents.flatMap((incident) => incident.products),
      ...filters.tags,
      ...filters.excludes.filter(
        (value) => !ISSUE_STATES.some((state) => state === value)
      ),
    ]),
  ]
    .filter((tag) => !EXCLUDED_TAGS.has(tag) && !ISSUE_TYPE_TAGS.includes(tag))
    .sort()
  const types = ISSUE_TYPE_TAGS.filter((tag) =>
    incidents.some((incident) =>
      incident.posts.some((post) => post.tags?.includes(tag))
    )
  )
  const tagControls = {
    incidents,
    filters,
    onToggle: (tag: string) => update({ tags: toggleValue(filters.tags, tag) }),
    onExclude: (tag: string) =>
      update(nextFilter(filters, "tags", tag, "exclude")),
  }
  const sourceItems = useMemo(
    () =>
      ["", "MS", "AWS"].map((key) => ({
        key,
        label: (
          <>
            {key || "전체"}
            <span className="count">
              {
                incidents.filter((incident) => !key || incident.source === key)
                  .length
              }
            </span>
          </>
        ),
      })),
    [incidents]
  )
  const reset = (
    <button
      type="button"
      className="reset-button"
      disabled={!active}
      onClick={clear}
    >
      초기화
    </button>
  )
  const mode = (
    <FilterMode mode={filters.mode} onChange={(mode) => update({ mode })} />
  )
  const controls = (compact = false) => (
    <FilterControls
      incidents={incidents}
      filters={filters}
      onChange={update}
      products={products}
      types={types}
      compact={compact}
      actions={
        <>
          {reset}
          {mode}
        </>
      }
    />
  )
  const calendar = (
    <IssueCalendar
      incidents={incidents.filter((incident) =>
        matchesFilters(incident, { ...filters, day: "", from: "", to: "" })
      )}
      month={month}
      onMonth={setMonth}
      today={today}
      day={filters.day}
      onDay={(day) =>
        update({ day: day === filters.day ? "" : day, from: "", to: "" })
      }
    />
  )
  return (
    <Wrapper
      style={
        {
          "--issue-header-offset": `${scrolled ? collapsedHeight + 12 : 0}px`,
        } as CSSProperties
      }
    >
      <div className="strip">
        <SlidingTabs
          className="sources"
          items={sourceItems}
          value={filters.source}
          onChange={(source) => update({ source })}
          label="이슈 출처"
        />
        {(filters.day || filters.from || filters.to) && (
          <p className="selected-date mono" aria-live="polite">
            {filters.day ||
              `${filters.from || "처음"} - ${filters.to || "마지막"}`}
          </p>
        )}
      </div>
      <div className="cols">
        <aside className="lt">
          <div className="panel filter-panel">
            {scrolled && (
              <button type="button" className="to-top" onClick={top}>
                <FiArrowUp aria-hidden />맨 위로
              </button>
            )}
            <label className="find">
              <FiSearch aria-hidden />
              <input
                ref={searchInput}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="제목·유형·제품·CVE·KB 찾기"
                aria-label="이슈 검색"
              />
              {!!search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("")
                    searchInput.current?.focus()
                  }}
                  aria-label="검색어 지우기"
                >
                  <FiX aria-hidden />
                </button>
              )}
            </label>
            <div className="mobile-actions">
              <button type="button" onClick={() => setSheet("date")}>
                <FiCalendar aria-hidden />
                날짜 고르기
              </button>
              <button type="button" onClick={() => setSheet("view")}>
                <FiSliders aria-hidden />
                보기 설정
              </button>
            </div>
            {controls()}
            <button
              className="range-button"
              type="button"
              onClick={() => setRangeOpen(true)}
            >
              <FiCalendar aria-hidden />
              기간으로 찾기
            </button>
          </div>
        </aside>
        <div className="mid panel" data-main-col>
          <div className="heading" ref={heading}>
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
          <div aria-live="polite">
            {ISSUE_STATES.map((state) => {
              const group = filtered.filter(
                (incident) => incident.state === state
              )
              return (
                !!group.length && (
                  <section key={state}>
                    <h2 className="group-title">
                      <i
                        style={{
                          background: ISSUE_COLORS[theme.scheme][state],
                        }}
                      />
                      {state}
                      <span className="mono">{group.length}</span>
                    </h2>
                    <div className="collection" data-view={view}>
                      {group.map((incident, index) =>
                        view === "bundle" ? (
                          <BundleCard
                            key={incident.post.id}
                            incident={incident}
                            tagControls={tagControls}
                            search={search}
                          />
                        ) : (
                          <IncidentCard
                            key={incident.post.id}
                            incident={incident}
                            tagControls={tagControls}
                            view={view}
                            search={search}
                            tile={getIncidentTile(index, group.length)}
                          />
                        )
                      )}
                    </div>
                  </section>
                )
              )
            })}
            {!filtered.length && (
              <div className="empty">
                조건에 맞는 이슈가 없습니다.
                <br />
                <button type="button" onClick={clear} disabled={!active}>
                  초기화
                </button>
              </div>
            )}
          </div>
        </div>
        <aside className="rt">
          <div className="panel">{calendar}</div>
          <div className="panel">
            <ViewSettings {...preferences} />
          </div>
          <div className="panel briefing-links">
            <h3>매일 수집본</h3>
            <Link href="/briefing/ms" onClick={handleLinkClick}>
              MS 이슈 체크
            </Link>
            <Link href="/briefing/aws" onClick={handleLinkClick}>
              AWS 이슈 체크
            </Link>
            <p className="note">매일 모은 소식은 브리핑에서 볼 수 있습니다.</p>
          </div>
        </aside>
      </div>
      <div
        className="collapsed-header"
        ref={collapsedHeader}
        data-visible={scrolled}
        aria-hidden={!scrolled}
        {...(!scrolled ? { inert: "" } : {})}
      >
        <div className="collapsed-title">
          <strong>이슈 알림</strong>
          <span className="mono">{filtered.length}건</span>
        </div>
        {controls(true)}
      </div>
      {scrolled && (
        <div className="floating-actions" role="group" aria-label="이슈 도구">
          <button
            type="button"
            onClick={() => setSheet("filters")}
            aria-label={`필터${active ? ", 조건 적용 중" : ""}`}
          >
            <MdFilterList aria-hidden />
            {active && <i className="active-dot" />}
          </button>
          <button
            type="button"
            onClick={() => setSheet("date")}
            aria-label="날짜 고르기"
          >
            <FiCalendar aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setSheet("view")}
            aria-label="보기 설정"
          >
            <FiSliders aria-hidden />
          </button>
          <button type="button" onClick={top} aria-label="맨 위로">
            <FiArrowUp aria-hidden />
          </button>
        </div>
      )}
      <IssueSheet open={!!sheet} title="이슈 도구" onClose={() => setSheet("")}>
        <SlidingTabs
          className="sheet-tabs"
          items={sheetTabs}
          value={sheet}
          onChange={setSheet}
          label="이슈 도구 선택"
        />
        {sheet === "filters" && controls()}
        {sheet === "date" && calendar}
        {sheet === "view" && <ViewSettings {...preferences} />}
      </IssueSheet>
      <RangeDialog
        open={rangeOpen}
        onClose={() => setRangeOpen(false)}
        incidents={incidents}
        today={today}
        from={filters.from}
        to={filters.to}
        onApply={(from, to) => update({ from, to, day: "" })}
      />
    </Wrapper>
  )
}
