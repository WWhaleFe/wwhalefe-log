import {
  BriefingIndex,
  BriefingDoc,
  BriefingSource,
  BriefingBlock,
  BriefingCard,
  BriefingLink,
} from "src/libs/briefing/types"
import { sourceDates, closestDate } from "src/libs/briefing/dates"
export type BriefingState = {
  src: string
  date: string
  q: string
  cal: [number, number]
  sheet: string
  today: string
  opt: Record<string, string>
}
export const STORE = "wwhalefe-briefing-view"
export const WD = ["일", "월", "화", "수", "목", "금", "토"]
export const esc = (s: unknown) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        c
      ]!)
  )
const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "")
  } catch {
    return ""
  }
}
export const isoOf = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
export const OPTS: Record<
  string,
  {
    label: string
    vals: string[]
    names: string[]
    cls?: string[]
    def: string
  }
> = {
  fs: {
    label: "글자 크기",
    vals: ["15", "17", "19", "21"],
    names: ["가", "가", "가", "가"],
    cls: ["f1", "f2", "f3", "f4"],
    def: "17",
  },
  lh: {
    label: "줄 간격",
    vals: ["1.65", "1.8", "2"],
    names: ["좁게", "보통", "넓게"],
    def: "1.8",
  },
  mw: {
    label: "글 폭",
    vals: ["36em", "44em", "60em"],
    names: ["좁게", "보통", "넓게"],
    def: "44em",
  },
  view: {
    label: "보기",
    vals: ["full", "titles"],
    names: ["자세히", "제목만"],
    def: "full",
  },
  kw: {
    label: "키워드 강조",
    vals: ["on", "off"],
    names: ["켜기", "끄기"],
    def: "on",
  },
}
export const ICON_LL =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5l-7 7 7 7M19 5l-7 7 7 7"/></svg>'
export const ICON_RR =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5l7 7-7 7M5 5l7 7-7 7"/></svg>'
export const ICON_L =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>'
export const ICON_R =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
export const ICON_TODAY =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></svg>'
export const ICON_CAL =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>'
export const ICON_OPT =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>'
export const ICON_FILTER =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M7 12h10M10 17h4"/></svg>'
export const svgUp =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>'

export function tone(k?: string) {
  if (!k) return ""
  if (/긴급|장애|유발|진행 중|조사/.test(k)) return "red"
  if (/보안|완화|지원 종료/.test(k)) return "amber"
  if (/해결/.test(k)) return "green"
  return ""
}
export function linksHTML(ls?: BriefingLink[]) {
  if (!ls || !ls.length) return ""
  const long = ls.some((l) => l.text.length > 22)
  return `<div class="srcl${long ? " long" : ""}"><span class="lab">출처 ${
    ls.length
  }</span>${ls
    .map(
      (l) =>
        `<a href="${esc(
          l.url
        )}" target="_blank" rel="noopener noreferrer" title="${esc(
          l.text
        )}"><span>${esc(l.text)}</span>${
          long ? `<span class="host">${esc(host(l.url))}</span>` : ""
        }</a>`
    )
    .join("")}</div>`
}

// 소식을 날짜를 넘어 알아보는 열쇠: 첫 출처 주소(없으면 제목 링크·제목 글자)
export const cardKey = (b: BriefingCard) =>
  b.links[0]?.url ||
  b.title.match(/href="([^"]+)"/)?.[1] ||
  b.title.replace(/<[^>]+>/g, "").trim()
// 브리핑 안쪽 링크(다른 날 브리핑)는 새 탭으로 열고, 소식 안에서 걸린 것은 그 소식 자리로 바로 가게 focus 를 붙인다
const inLinks = (html: string, key?: string) =>
  html.replace(
    /<a href="(\/briefing\/[^"?#]+)" class="in">/g,
    (_, href) =>
      `<a href="${href}${
        key ? `?focus=${encodeURIComponent(key)}` : ""
      }" class="in" target="_blank" rel="noopener">`
  )
export function cardHTML(b: BriefingCard, counter = { n: 0 }) {
  const t = tone(b.kind),
    no = String(++counter.n).padStart(2, "0")
  const top = [
    `<span class="no">${no}</span>`,
    b.kind
      ? `<span class="kind ${
          t === "red" ? "red" : ""
        }"><span class="dot ${t}"></span>${esc(b.kind)}</span>`
      : "",
    b.svc ? `<span class="svc mono">${esc(b.svc)}</span>` : "",
    b.date ? `<span class="date mono">${esc(b.date)}</span>` : "",
  ].join("")
  const fields = b.fields.length
    ? `<dl class="fields">${b.fields
        .map(
          ([k, v]) =>
            `<div style="display:contents" class="${
              /대응|해결 내용/.test(k) ? "fix" : ""
            }"><dt>${esc(k)}</dt><dd>${v}</dd></div>`
        )
        .join("")}</dl>`
    : ""
  const notes = b.notes.length
    ? `<ul class="notes">${b.notes.map((n) => `<li>${n}</li>`).join("")}</ul>`
    : ""
  const onlyNo = !b.kind && !b.svc && !b.date
  const key = cardKey(b)
  return `<article class="item" data-k="${esc(key)}" ${
    t ? `data-tone="${t}"` : ""
  }${b.f?.length ? ` data-f="${b.f.join(" ")}"` : ""}><div class="top${
    onlyNo ? " only-no" : ""
  }">${top}</div><h3>${b.title}</h3>${
    b.orig ? `<p class="orig">${esc(b.orig)}</p>` : ""
  }${inLinks(
    (b.body ? `<p class="body">${b.body}</p>` : "") + fields + notes,
    key
  )}${linksHTML(b.links)}</article>`
}
export function blocksHTML(bs: BriefingBlock[], counter = { n: 0 }) {
  let h = ""
  let run: string[] = []
  const flush = () => {
    if (run.length) {
      h += `<ul class="lk">${run.join("")}</ul>`
      run = []
    }
  }
  for (const b of bs) {
    if (b.t === "link") {
      run.push(
        `<li><a href="${esc(
          b.url
        )}" target="_blank" rel="noopener noreferrer">${esc(
          b.text
        )}</a><span class="mono">${esc(b.src || host(b.url))}</span></li>`
      )
      continue
    }
    flush()
    if (b.t === "card") h += cardHTML(b, counter)
    else if (b.t === "sub")
      h += b.minor
        ? `<h4 class="sub">${esc(b.text)}</h4>`
        : `<h3 class="sub">${esc(b.text)}</h3>`
    else if (b.t === "note") h += `<p class="note">${b.html}</p>`
    else if (b.t === "details")
      h += `<details class="more"><summary>${esc(
        b.summary
      )}</summary><div class="in well">${blocksHTML(
        b.blocks,
        counter
      )}</div></details>`
  }
  flush()
  return h
}

// 참고 원문(요약에 쓰지 않은 수집 원문 수)은 칸이 아니라 수집 정보 줄에 적는다
const REF = "참고 원문"
const refText = (d: BriefingDoc) => {
  const r = d.summary.find((x) => x.label === REF)
  return r ? ` · <span class="nw">${REF} ${r.n}건</span>` : ""
}
// 칸으로 보일 요약: 원래 번호(i)를 유지해야 소식의 f 번호와 맞는다
const summaryTiles = (d: BriefingDoc) =>
  d.summary.map((x, i) => ({ ...x, i })).filter((x) => x.label !== REF)

export function tilesHTML(index: BriefingIndex, d: BriefingDoc) {
  if (
    index.sources.find((s) => s.key === d.key)!.tiles !== "summary" ||
    !d.summary.length
  )
    return d.sections
      .map(
        (s, i) =>
          `<button type="button" class="tile" data-act="tile" data-tile="s:${i}" aria-pressed="false"><div class="k">${esc(
            s.name
          )}</div><div class="n">${s.count}<small>${
            index.sources.find((s) => s.key === d.key)!.unit
          }</small></div></button>`
      )
      .join("")
  return summaryTiles(d)
    .map(({ i, ...x }) => {
      // 해당 소식을 찾은 칸만 누르는 필터가 된다
      const on = x.filter && x.n > 0
      const tag = on ? "button" : "div"
      const attrs = on
        ? ` type="button" data-act="tile" data-tile="f:${i}" aria-pressed="false"`
        : ""
      return `<${tag} class="tile ${
        x.alert ? "alert" : ""
      }"${attrs}><div class="k">${
        x.alert ? '<span class="dot red"></span>' : ""
      }${esc(x.label)}</div><div class="n">${
        x.n
      }<small>건</small></div></${tag}>`
    })
    .join("")
}
export function miniHTML(index: BriefingIndex, d: BriefingDoc) {
  const list =
    index.sources.find((s) => s.key === d.key)!.tiles !== "summary" ||
    !d.summary.length
      ? d.sections.map((s, i) => ({
          label: s.name,
          n: s.count,
          alert: false,
          tile: s.count ? `s:${i}` : "",
        }))
      : summaryTiles(d).map((x) => ({
          ...x,
          tile: x.filter && x.n > 0 ? `f:${x.i}` : "",
        }))
  // 머리가 접혀도 같은 필터를 쓸 수 있게 작은 칸도 단추로 만든다. 키워드 and/or 토글은 칸 바로 왼쪽에 둔다
  return (
    resetHTML() +
    kwModeHTML() +
    list
      .map((x) => {
        const cls = x.alert ? "alert" : ""
        const inner = `${esc(x.label)}<em>${x.n}</em>`
        return x.tile
          ? `<button type="button" class="${cls}" data-act="tile" data-tile="${x.tile}" aria-pressed="false">${inner}</button>`
          : `<span class="${cls}">${inner}</span>`
      })
      .join("")
  )
}
// 걸린 필터(칸·키워드·검색어)를 한 번에 푸는 단추. 걸린 것이 없으면 흐리게 막힌다
export const resetHTML = () =>
  `<button type="button" class="freset" data-act="clear-all" disabled>초기화</button>`
// 고른 칸·키워드를 and/or 로 거는 토글(머리 큰 쪽·접힌 쪽·모바일 필터 창에서 쓴다)
export const kwModeHTML = () =>
  `<span class="kwmode" role="group" aria-label="필터 조건"><button type="button" data-act="kw-mode" data-mode="and" aria-pressed="false" title="고른 칸·키워드를 모두 만족하는 소식">AND</button><button type="button" data-act="kw-mode" data-mode="or" aria-pressed="true" title="고른 칸·키워드 중 하나라도 만족하는 소식">OR</button></span>`
export function tocHTML(d: BriefingDoc) {
  return d.sections
    .map(
      (s, i) =>
        `<a href="#sec-${i}" data-i="${i}" data-act="jump"><span>${esc(
          s.name
        )}</span><span class="mono">${s.count}</span></a>`
    )
    .join("")
}
export function searchHTML(
  m: BriefingSource,
  id: string,
  state: BriefingState
) {
  return `<label class="search well"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input class="q" id="${id}" aria-label="${esc(
    m.tab
  )}에서 찾기" placeholder="${esc(m.tab)}에서 찾기" value="${esc(
    state.q
  )}" data-act="filter"></label>`
}

export function pageHTML(
  index: BriefingIndex,
  d: BriefingDoc,
  state: BriefingState
) {
  const m = index.sources.find((s) => s.key === d.key)!
  const wdl = WD[new Date(state.date + "T00:00").getDay()]
  const legend = `<div class="legend"><span><em class="kw">키워드</em> 강조</span><span class="lg-id"><em class="kw id">${
    m.risk ? "KB·CVE·수치" : "금액·비율·인원"
  }</em></span>${
    !m.risk
      ? ""
      : `<span><em class="hot">빨간 글씨</em> 위험 신호</span><span class="lg-tone"><span class="dot red"></span>장애·긴급</span><span class="lg-tone"><span class="dot amber"></span>보안·주의</span><span class="lg-tone"><span class="dot green"></span>해결</span>`
  }<span class="off">키워드 강조 꺼짐</span></div>`
  const secs = d.sections
    .map(
      (s, i) => `<section class="sec clay" id="sec-${i}" data-i="${i}">
      <h2><span>${esc(s.name)}</span><span class="mono">${s.count}${
        m.unit
      }</span></h2>${inLinks(blocksHTML(s.blocks))}</section>`
    )
    .join("")
  return `
    <div class="hero barsurf" id="hero">
      <div class="row"><h1>${esc(
        m.title
      )}</h1><span class="swap"><span class="when mono">${
    state.date
  } (${wdl}) · ${d.time} 수집 · <span class="nw">${
    index.dates[state.src]?.[state.date] || 0
  }${m.unit}</span>${refText(
    d
  )}</span><span class="crumb" aria-live="polite"><span class="sep">›</span><b id="crumbName"></b><span class="mono" id="crumbN"></span></span></span><span class="rowmode">${resetHTML()}${kwModeHTML()}</span></div>
      <div class="mini" id="mini">${miniHTML(index, d)}</div>
      ${
        d.keywords.length
          ? `<div class="mkw" id="mkw"><span class="lab">키워드</span>${d.keywords
              .map(
                (k) =>
                  `<button type="button" class="kw" data-act="keyword" data-k="${esc(
                    k.text
                  )}" aria-pressed="false">${esc(k.text)}<span class="mono">${
                    k.n
                  }</span></button>`
              )
              .join("")}</div>`
          : ""
      }
      <div class="grow">
        <div>
          <div class="when when-m mono">${state.date} (${wdl}) · ${
    d.time
  } 수집 · <span class="nw">${index.dates[state.src]?.[state.date] || 0}${
    m.unit
  }</span>${refText(d)}</div><div class="intro">${d.intro
    .map((t) => `<p>${t}</p>`)
    .join("")}</div>
          ${
            d.keywords.length
              ? `<div class="kws"><span class="lab">오늘의 키워드</span>${d.keywords
                  .map(
                    (k) =>
                      `<button type="button" class="kw" data-act="keyword" data-k="${esc(
                        k.text
                      )}" aria-pressed="false">${esc(
                        k.text
                      )}<span class="mono">${k.n}</span></button>`
                  )
                  .join("")}</div>`
              : ""
          }
          ${legend}
        </div>
        <div class="tiles">${tilesHTML(index, d)}</div>
      </div>
    </div>
    <div class="hero-space" id="heroSpace"></div>
    <div class="layout">
      ${leftHTML(index, d, state)}
      <div class="mid">
        <div class="m-tools"><div class="m-acts"><button class="mbtn" data-act="sheet" data-tab="cal">${ICON_CAL}날짜 고르기</button><button class="mbtn" data-act="sheet" data-tab="opt">${ICON_OPT}보기 설정</button></div>${searchHTML(
    m,
    "qm",
    state
  )}<nav class="toc" aria-label="목차">${tocHTML(
    d
  )}</nav>${rangeBtnHTML()}</div>
        <div class="sections">${secs}</div>
      </div>
      ${rightHTML(index, d, state)}
    </div>`
}

export function barHTML(index: BriefingIndex, state: BriefingState) {
  const { src, date, today } = state
  const tabs = index.sources
    .map((s) => {
      const target = closestDate(index, s.key, date)
      const has = Object.prototype.hasOwnProperty.call(
        index.dates[s.key] || {},
        date
      )
      return `<button role="tab" data-tab-key="${esc(s.key)}" class="${
        src === s.key ? "on" : ""
      } ${has ? "" : "none"}" aria-selected="${src === s.key}" ${
        target
          ? `data-act="go" data-src="${esc(s.key)}" data-date="${target}"`
          : "disabled"
      }>${esc(s.tab)}<span class="c">${
        index.dates[s.key]?.[date] || 0
      }</span></button>`
    })
    .join("")
  const dates = sourceDates(index, src),
    at = dates.indexOf(date)
  const end = Math.min(dates.length, Math.max(at + 4, 7))
  const nearStart = Math.max(0, Math.min(at - 1, dates.length - 3))
  const near = new Set(dates.slice(nearStart, nearStart + 3))
  const buttons = dates
    .slice(Math.max(0, end - 7), end)
    .map(
      (d) =>
        `<button class="${d === date ? "on" : ""} ${
          d === today ? "today" : ""
        } ${near.has(d) ? "" : "old"}" ${
          d === date ? 'aria-current="date"' : ""
        } data-act="go" data-date="${d}" aria-label="${d}${
          d === today ? " 오늘" : ""
        }">${d.slice(5)} <span class="wd">${
          d === today ? "오늘" : WD[new Date(d + "T00:00").getDay()]
        }</span></button>`
    )
    .join("")
  // 1주 단위 이동: 7일 앞뒤 날짜에서 가장 가까운 수집본(없으면 그쪽 끝 날짜)
  const back7 = addDays(date, -7),
    fwd7 = addDays(date, 7)
  const weekBack =
    at > 0
      ? dates.filter((d) => d <= back7).slice(-1)[0] || dates[0]
      : undefined
  const weekFwd =
    at >= 0 && at < dates.length - 1
      ? dates.find((d) => d >= fwd7) || dates[dates.length - 1]
      : undefined
  const arrow = (
    d: string | undefined,
    cls: string,
    icon: string,
    label: string
  ) =>
    `<button class="dnav ${cls}" ${
      d
        ? `data-act="go" data-date="${d}" aria-label="${label} ${d}"`
        : `disabled aria-label="${label} 없음"`
    }>${icon}</button>`
  return `<div class="seg well srcs" role="tablist" aria-label="브리핑 종류" style="--cols:${
    index.sources.length <= 4
      ? index.sources.length
      : Math.ceil(index.sources.length / 2)
  }">${tabs}</div><div class="datenav">${arrow(
    weekBack,
    "wprev",
    ICON_LL,
    "1주 전"
  )}${arrow(
    dates[at - 1],
    "prev",
    ICON_L,
    "이전 날"
  )}<div class="seg well dates">${buttons}</div>${arrow(
    dates[at + 1],
    "next",
    ICON_R,
    "다음 날"
  )}${arrow(weekFwd, "wnext", ICON_RR, "1주 후")}<button class="todaybtn" ${
    date === today || !dates.includes(today)
      ? "disabled"
      : `data-act="go" data-date="${today}"`
  } aria-label="오늘 ${today} 브리핑">${ICON_TODAY}오늘</button></div>`
}

export function calHTML(index: BriefingIndex, state: BriefingState) {
  const [y, m] = state.cal
  const years = [
    ...new Set([
      y,
      ...sourceDates(index, state.src).map((d) => +d.slice(0, 4)),
    ]),
  ].sort()
  let cells = WD.map(
    (w, i) => `<span class="wd ${i === 0 ? "sun" : ""}">${w}</span>`
  ).join("")
  for (let i = 0; i < new Date(y, m, 1).getDay(); i++) cells += "<span></span>"
  for (let day = 1; day <= new Date(y, m + 1, 0).getDate(); day++) {
    const d = isoOf(y, m, day),
      has = Object.prototype.hasOwnProperty.call(
        index.dates[state.src] || {},
        d
      )
    cells += `<button class="${has ? "has" : ""} ${
      d === state.date ? "on" : ""
    } ${d === state.today ? "today" : ""}" ${
      has
        ? `data-act="go" data-date="${d}" aria-label="${d} 브리핑 보기"`
        : "disabled"
    }>${day}</button>`
  }
  return `<div class="cal-h"><select aria-label="연도" data-act="year">${years
    .map(
      (v) => `<option value="${v}" ${v === y ? "selected" : ""}>${v}년</option>`
    )
    .join("")}</select><select aria-label="월" data-act="month">${Array.from(
    { length: 12 },
    (_, i) =>
      `<option value="${i}" ${i === m ? "selected" : ""}>${i + 1}월</option>`
  ).join(
    ""
  )}</select><span class="sp"></span><button aria-label="이전 달" data-act="month-shift" data-delta="-1">‹</button><button aria-label="다음 달" data-act="month-shift" data-delta="1">›</button></div><div class="cal">${cells}</div><p class="cal-note">점이 있는 날에 수집본이 있습니다</p>`
}
// 보기 설정 이름: 네 글자 이상이면 띄어쓰기에서 두 줄로 나누고, 줄마다 글자를 이름 칸 양끝에 맞춰 벌린다
const optLabel = (label: string) => {
  const lines =
    label.replace(/ /g, "").length >= 4
      ? label.split(" ")
      : [label.replace(/ /g, "")]
  return `<span class="nm">${lines
    .map(
      (ln) =>
        `<span class="ln">${Array.from(ln)
          .map((c) => `<span>${c}</span>`)
          .join("")}</span>`
    )
    .join("")}</span>`
}
export function togHTML(k: string, state: BriefingState) {
  const o = OPTS[k],
    i = o.vals.indexOf(state.opt[k])
  // 값이 셋 이상이면 누른 값으로 바로 가고(이미 고른 값은 그대로), 양옆 화살표로 한 칸씩 옮긴다
  if (o.vals.length >= 3)
    return `<div class="opt">${optLabel(
      o.label
    )}<div class="stepper"><button type="button" class="arr" data-act="opt-step" data-k="${k}" data-d="-1" aria-label="${
      o.label
    } 이전 값" ${
      i <= 0 ? "disabled" : ""
    }>${ICON_L}</button><div class="tog multi" data-k="${k}" role="radiogroup" aria-label="${
      o.label
    }" style="--n:${
      o.vals.length
    };--i:${i}"><span class="thumb"></span>${o.names
      .map(
        (nm, j) =>
          `<button type="button" class="l ${o.cls?.[j] || ""} ${
            j === i ? "on" : ""
          }" data-act="opt-set" data-k="${k}" data-i="${j}" role="radio" aria-checked="${
            j === i
          }" aria-label="${k === "fs" ? o.vals[j] + "px" : nm}">${nm}</button>`
      )
      .join(
        ""
      )}</div><button type="button" class="arr" data-act="opt-step" data-k="${k}" data-d="1" aria-label="${
      o.label
    } 다음 값" ${
      i >= o.vals.length - 1 ? "disabled" : ""
    }>${ICON_R}</button></div></div>`
  return `<div class="opt">${optLabel(
    o.label
  )}<button class="tog" data-act="cycle" data-k="${k}" style="--n:${
    o.vals.length
  };--i:${i}" aria-label="${o.label}: ${o.names[i]}${
    k === "fs" ? " (" + state.opt[k] + "px)" : ""
  }. 누르면 다음 값"><span class="thumb"></span>${o.names
    .map(
      (nm, j) =>
        `<span class="l ${o.cls?.[j] || ""} ${
          j === i ? "on" : ""
        }">${nm}</span>`
    )
    .join("")}</button></div>`
}
export const optHTML = (state: BriefingState) =>
  Object.keys(OPTS)
    .map((k) => togHTML(k, state))
    .join("") +
  '<p class="saved"><span>이 브라우저에 자동 저장됨</span><button data-act="reset">기본값</button></p>'
export const leftHTML = (
  index: BriefingIndex,
  doc: BriefingDoc,
  state: BriefingState
) =>
  `<aside class="lt"><div class="card clay"><button class="totop-in" data-act="top">${svgUp}맨 위로</button>${searchHTML(
    index.sources.find((s) => s.key === doc.key)!,
    "q",
    state
  )}<nav class="toc" aria-label="목차">${tocHTML(
    doc
  )}</nav>${rangeBtnHTML()}</div></aside>`
export const rightHTML = (
  index: BriefingIndex,
  doc: BriefingDoc,
  state: BriefingState
) =>
  `<aside class="rt"><div class="card clay"><h4>날짜 고르기</h4><div class="calBody">${calHTML(
    index,
    state
  )}</div></div><div class="card clay"><h4>보기 설정</h4><div class="optBody">${optHTML(
    state
  )}</div></div></aside>`
export const fabHTML = () =>
  `<button class="fab-flt" aria-label="필터" data-act="sheet" data-tab="flt">${ICON_FILTER}<span class="fdot"></span></button><button aria-label="날짜 고르기" data-act="sheet" data-tab="cal">${ICON_CAL}</button><button aria-label="보기 설정" data-act="sheet" data-tab="opt">${ICON_OPT}</button><button aria-label="맨 위로" data-act="top">${svgUp}</button>`
export const sheetHTML = () =>
  `<div class="scrim" data-act="close"></div><div class="panel" role="dialog" aria-modal="true" aria-label="필터, 날짜, 보기 설정" tabindex="-1"><div class="grab"></div><div class="seg well tabs" id="sheetTabs"></div><div id="sheetBody"></div><button class="mbtn" data-act="close">닫기</button></div>`
export function initialState(doc: BriefingDoc, today: string): BriefingState {
  const d = new Date(doc.date + "T00:00")
  return {
    src: doc.key,
    date: doc.date,
    q: "",
    cal: [d.getFullYear(), d.getMonth()],
    sheet: "cal",
    today,
    opt: Object.fromEntries(Object.entries(OPTS).map(([k, o]) => [k, o.def])),
  }
}

// ── 기간으로 찾기 ─────────────────────────────────────────────
export const RANGE_MAX_DAYS = 62
export const rangeBtnHTML = () =>
  `<button type="button" class="rangebtn" data-act="range-open">${ICON_CAL}기간으로 찾기</button>`
export const rangeDlgHTML = () =>
  `<div class="dlg-in"><header class="dlg-h"><h3>기간으로 찾기</h3><span class="dlg-src mono" id="rSrc"></span><button type="button" class="dlg-x" data-act="range-close" aria-label="닫기"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><label class="search well"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="rq" aria-label="찾을 말" placeholder="찾을 말 (비우면 기간 안 모든 소식)" autocomplete="off"></label><div class="rpre" id="rPre"></div><div class="rcal-nav"><button type="button" data-act="range-month" data-delta="-1" aria-label="이전 달">‹</button><button type="button" data-act="range-month" data-delta="1" aria-label="다음 달">›</button></div><div class="rcal" id="rCal"></div><div class="rfoot"><p class="rsum" id="rSum" aria-live="polite"></p><button type="button" class="rclear" data-act="range-clear">초기화</button><button type="button" class="rrun" data-act="range-run" id="rRun">찾기</button></div><div class="rres" id="rRes" aria-live="polite"></div></div>`

export type RangeState = {
  y: number
  m: number
  start: string
  end: string
}
export const addDays = (d: string, n: number) => {
  const t = new Date(d + "T00:00")
  t.setDate(t.getDate() + n)
  return isoOf(t.getFullYear(), t.getMonth(), t.getDate())
}
// 한 날만 고른 동안에는 그날에서 앞뒤로 최대 기간 안쪽만 고를 수 있다
export const rangeLimit = (r: RangeState) =>
  r.start && !r.end
    ? [
        addDays(r.start, -(RANGE_MAX_DAYS - 1)),
        addDays(r.start, RANGE_MAX_DAYS - 1),
      ]
    : null
export function rangePresetHTML() {
  return [
    ["7", "최근 7일"],
    ["14", "최근 2주"],
    ["30", "최근 30일"],
    ["month", "이번 달"],
  ]
    .map(
      ([v, l]) =>
        `<button type="button" data-act="range-preset" data-v="${v}">${l}</button>`
    )
    .join("")
}
// 호텔 예약 달력처럼 두 달을 나란히 그리고 첫날·끝날·그 사이를 이어 칠한다
export function rangeCalHTML(
  index: BriefingIndex,
  src: string,
  today: string,
  r: RangeState
) {
  const have = index.dates[src] || {}
  const lo = r.start,
    hi = r.end
  const limit = rangeLimit(r)
  // 띠(band): 기간이 두 날 이상일 때 첫날은 오른쪽 반, 끝날은 왼쪽 반, 사이는 칸 전체를 칠한다
  const band = !!(lo && hi && lo !== hi)
  const month = (y: number, m: number) => {
    let cells = WD.map(
      (w, i) => `<span class="wd ${i === 0 ? "sun" : ""}">${w}</span>`
    ).join("")
    for (let i = 0; i < new Date(y, m, 1).getDay(); i++)
      cells += "<span></span>"
    for (let day = 1; day <= new Date(y, m + 1, 0).getDate(); day++) {
      const d = isoOf(y, m, day)
      const off = d > today || (!!limit && (d < limit[0] || d > limit[1]))
      const cls = [
        Object.prototype.hasOwnProperty.call(have, d) ? "has" : "",
        d === lo ? "s" : "",
        d === hi || (lo && !hi && d === lo) ? "e" : "",
        lo && hi && d > lo && d < hi ? "in" : "",
        band && (d === lo || d === hi) ? "band" : "",
        d === today ? "today" : "",
      ].join(" ")
      cells += `<button type="button" class="${cls}" ${
        off ? "disabled" : `data-act="range-day" data-d="${d}"`
      } aria-label="${d}"${
        d === lo || d === hi ? ' aria-pressed="true"' : ""
      }><span>${day}</span></button>`
    }
    return `<div class="mon"><h5>${y}년 ${
      m + 1
    }월</h5><div class="rgrid">${cells}</div></div>`
  }
  const n = new Date(r.y, r.m + 1, 1)
  return month(r.y, r.m) + month(n.getFullYear(), n.getMonth())
}

// 모바일 아래 창의 필터 탭: 요약 칸(같은 data-act 라 큰 머리와 상태가 함께 맞춰진다) + 키워드와 AND/OR
export function fltHTML(index: BriefingIndex, d: BriefingDoc) {
  const kws = d.keywords.length
    ? `<div class="fhead"><span>키워드</span></div><div class="kws fkws">${d.keywords
        .map(
          (k) =>
            `<button type="button" class="kw" data-act="keyword" data-k="${esc(
              k.text
            )}" aria-pressed="false">${esc(k.text)}<span class="mono">${
              k.n
            }</span></button>`
        )
        .join("")}</div>`
    : ""
  return `<div class="fsum"><span>보이는 소식 <b class="flt-n mono"></b></span><span class="fsum-r">${resetHTML()}${kwModeHTML()}</span></div><div class="fhead"><span>요약 칸</span></div><div class="tiles">${tilesHTML(
    index,
    d
  )}</div>${kws}`
}
