import { openImageViewer } from "src/libs/utils/imageViewer"
import {
  BriefingBlock,
  BriefingCard,
  BriefingDoc,
  BriefingProps,
} from "src/libs/briefing/types"
import {
  briefingURL,
  closestDate,
  koreaToday,
  sourceDates,
} from "src/libs/briefing/dates"
import {
  canAnimateTransition,
  afterRouteRender,
  TransitionDocument,
} from "src/libs/utils/viewTransition"
import {
  barHTML,
  calHTML,
  fltHTML,
  optHTML,
  initialState,
  OPTS,
  STORE,
  WD,
  addDays,
  rangeCalHTML,
  rangePresetHTML,
  RangeState,
  cardKey,
  RANGE_MAX_DAYS,
} from "./render"

// ── 찾기 도우미 ──
const ENT: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  "#39": "'",
}
const stripTags = (h: string) =>
  h
    .replace(/<[^>]+>/g, " ")
    .replace(/&(amp|lt|gt|quot|#39);/g, (_, k) => ENT[k])
    .replace(/\s+/g, " ")
    .trim()
const escH = (v: string) =>
  v.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] || c)
  )
const reEsc = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
// 글자를 안전하게 옮기면서 찾는 말에 형광 표시를 붙인다
const markText = (text: string, term: string) => {
  const e = escH(text)
  return term
    ? e.replace(
        new RegExp(reEsc(escH(term)), "gi"),
        (m) => `<mark class="hl">${m}</mark>`
      )
    : e
}
const snippet = (text: string, term: string, n = 110) => {
  const i = term ? text.toLowerCase().indexOf(term.toLowerCase()) : -1
  const a = i > 40 ? i - 40 : 0
  return (
    (a ? "…" : "") + text.slice(a, a + n) + (a + n < text.length ? "…" : "")
  )
}
function* cardsIn(bs: BriefingBlock[]): Generator<BriefingCard> {
  for (const b of bs)
    if (b.t === "card") yield b
    else if (b.t === "details") yield* cardsIn(b.blocks)
}
// 출처별로 마지막 기간·찾는 말을 기억해 다시 열면 그대로 보여 준다
const rangeMemo: Record<string, { r: RangeState; q: string }> = {}
// 기간 찾기 결과를 눌러 다른 날짜로 갈 때, 새 화면에서 이어서 걸 찾는 말
const PENDING_Q = "bf-pending-q"
// 기간 찾기 결과를 눌러 다른 날짜로 간 뒤, 새 화면에 그 소식 자리로 가라고 알리는 이벤트
const FOCUS_EV = "bf-focus-item"

const esc = (v: string) =>
  v.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] || c)
  )

type Options = BriefingProps & {
  // 그 날짜 데이터를 받아 둔다(이미 받았으면 바로 끝난다)
  preload: (src: string, date: string) => Promise<boolean>
  // 화면을 그 날짜로 바꾼다. 바뀌면 true
  show: (src: string, date: string) => Promise<boolean>
  // 그 날짜 데이터를 받아 돌려준다(기간 찾기에 씀)
  load: (src: string, date: string) => Promise<BriefingDoc | null>
}
export function mountBriefing(
  root: HTMLElement,
  { index, doc, preload, show, load }: Options
) {
  const state = initialState(doc, koreaToday())
  const one = (s: string) => root.querySelector<HTMLElement>(s)!
  const all = (s: string) => Array.from(root.querySelectorAll<HTMLElement>(s))
  const reduced = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const behavior = () => (reduced() ? ("auto" as const) : ("smooth" as const))
  let disposed = false,
    frame = 0,
    H = 0,
    HMIN = 56,
    STACK = 136,
    curSec = -1
  let returnFocus: HTMLElement | null = null,
    navigating = false
  const collapseAt = () => Math.max(H - HMIN, 0)
  function layoutHero() {
    const hero = one("#hero"),
      space = one("#heroSpace")
    if (!hero || !space || !H) return
    const shrink = Math.min(Math.max(window.scrollY, 0), collapseAt())
    const p = collapseAt() ? shrink / collapseAt() : 0
    hero.style.height = `${H - shrink}px`
    space.style.height = `${shrink}px`
    hero.style.setProperty("--p", p.toFixed(4))
    hero.classList.toggle("past", p > 0.4)
    // 투명해진 머리 안 링크가 키보드 포커스를 가져가지 않게 한다.
    const grow = hero.querySelector<HTMLElement>(".grow")
    grow?.toggleAttribute("inert", p > 0.4)
    hero
      .querySelector<HTMLElement>(".rowmode")
      ?.toggleAttribute("inert", p > 0.4)
    // 접힌 머리의 작은 칸 필터는 보일 때만 누를 수 있다
    root.querySelector<HTMLElement>("#mini")?.toggleAttribute("inert", p < 0.6)
    root.querySelector<HTMLElement>("#mkw")?.toggleAttribute("inert", p < 0.6)
    one("#veil").style.height = `${
      hero.getBoundingClientRect().top + H - shrink - 4
    }px`
    root.dataset.collapse = String(collapseAt())
  }
  function measureHero() {
    const hero = one("#hero")
    if (!hero) return
    hero.style.height = "auto"
    hero.style.setProperty("--p", "0")
    H = hero.offsetHeight
    // 접힌 머리 높이: 첫 줄 3.5rem 고정 + 키워드 줄이 보이면 그 줄 아래까지(줄바꿈되면 실제로 잰다)
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    const mkw = hero.querySelector<HTMLElement>("#mkw")
    HMIN =
      mkw && mkw.offsetParent
        ? mkw.offsetTop + mkw.offsetHeight + 12
        : 3.5 * rem || 56
    root.style.setProperty("--hmin", `${HMIN}px`)
    layoutHero()
  }
  function measureStack() {
    const bar = one("#srcbar")
    STACK = (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight + 8
    root.style.setProperty("--stack", `${STACK}px`)
  }
  function trackSection() {
    const sections = all(".sec:not(.hide)")
    if (!sections.length) {
      one("#crumbName").textContent = ""
      one("#crumbN").textContent = ""
      all(".toc a").forEach((a) => a.classList.remove("on"))
      return
    }
    let current = sections[0]
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= STACK + HMIN + 48)
        current = section
      else break
    }
    const i = Number(current.dataset.i)
    if (curSec === i) return
    curSec = i
    all(".toc a").forEach((a) =>
      a.classList.toggle("on", Number(a.dataset.i) === i)
    )
    const name = one("#crumbName")
    name.textContent = doc.sections[i].name
    one("#crumbN").textContent =
      doc.sections[i].count + index.sources.find((s) => s.key === doc.key)!.unit
    name.classList.remove("in")
    void name.offsetWidth
    name.classList.add("in")
  }
  function onScroll() {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const deep = window.scrollY > 500
      root.classList.toggle("deep", deep)
      all("#fab, .totop-in").forEach((el) => {
        el.toggleAttribute("inert", !deep)
        el.setAttribute("aria-hidden", String(!deep))
      })
      root.classList.toggle("scrolled", window.scrollY > 4)
      layoutHero()
      trackSection()
    })
  }
  function resize() {
    measureStack()
    measureHero()
    curSec = -1
    onScroll()
  }
  // 요약 칸 필터: "f:번호"(요약 칸) 또는 "s:번호"(분야). 여러 개를 고를 수 있다
  const tiles = new Set<string>()
  const exTiles = new Set<string>()
  // 블로그·이슈 태그와 같은 순서: 선택 안 함 → 포함 → 제외 → 해제. 우클릭(exclude)은 바로 제외
  const cycle = (
    on: Set<string>,
    off: Set<string>,
    v: string,
    exclude: boolean
  ) => {
    const was = off.has(v) ? "off" : on.has(v) ? "on" : ""
    on.delete(v)
    off.delete(v)
    if (was === "off") return
    if (exclude || was === "on") off.add(v)
    else on.add(v)
  }
  const paint = (b: HTMLElement, on: boolean, off: boolean) => {
    b.setAttribute("aria-pressed", String(on))
    b.classList.toggle("ex", off)
    b.title = off
      ? "제외 중 · 한 번 더 누르면 해제"
      : on
      ? "포함 중 · 한 번 더 누르면 제외"
      : "누르면 포함 · 우클릭하면 제외"
    const name = b.dataset.name || (b.dataset.name = b.textContent || "")
    b.setAttribute("aria-label", name + (off ? ", 제외" : on ? ", 포함" : ""))
  }
  const tileOKFor = (item: HTMLElement, t: string) => {
    const [kind, v] = t.split(":")
    if (kind === "s") return item.closest<HTMLElement>(".sec")?.dataset.i === v
    return (item.dataset.f || "").split(" ").includes(v)
  }
  function paintTile() {
    all('[data-act="tile"]').forEach((b) =>
      paint(
        b,
        tiles.has(b.dataset.tile || ""),
        exTiles.has(b.dataset.tile || "")
      )
    )
    all(".tiles").forEach((t) => t.classList.toggle("has-on", !!tiles.size))
    root.classList.toggle("tile-on", picked())
  }
  // 칸과 키워드는 한 묶음의 조건이다. AND 면 고른 조건을 모두, OR 면 하나라도 만족하는 소식만 남긴다
  const kws = new Set<string>()
  const exKws = new Set<string>()
  const picked = () => !!(tiles.size || kws.size || exTiles.size || exKws.size)
  let kwMode: "and" | "or" = "or"
  const condOK = (
    item: HTMLElement,
    text: string,
    ts: Set<string>,
    ks: Set<string>
  ) => {
    // 제외는 AND/OR 와 상관없이 모두 적용한다
    if (
      Array.from(exTiles).some((t) => tileOKFor(item, t)) ||
      Array.from(exKws).some((k) => text.includes(k.toLowerCase()))
    )
      return false
    if (!ts.size && !ks.size) return true
    const hits = [
      ...Array.from(ts).map((t) => tileOKFor(item, t)),
      ...Array.from(ks).map((k) => text.includes(k.toLowerCase())),
    ]
    return kwMode === "and" ? hits.every(Boolean) : hits.some(Boolean)
  }
  function paintKw() {
    all('[data-act="keyword"]').forEach((b) =>
      paint(b, kws.has(b.dataset.k || ""), exKws.has(b.dataset.k || ""))
    )
    all('[data-act="kw-mode"]').forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.mode === kwMode))
    )
  }
  const tileLabel = (t: string) =>
    root.querySelector<HTMLElement>(`.tiles [data-tile="${t}"] .k`)
      ?.textContent || ""
  // 칸을 고르면 검색어를 비우고, 검색어를 넣으면 칸 필터를 푼다(키워드는 그대로 둔다)
  function setTile(next: string, exclude = false) {
    cycle(tiles, exTiles, next, exclude)
    paintTile()
    filter(tiles.size || exTiles.size ? "" : state.q)
    // 본문이 머리 아래로 지나가 있었다면 걸러진 목록의 첫머리로 올린다
    if (window.scrollY > collapseAt())
      window.scrollTo({ top: collapseAt(), behavior: behavior() })
  }
  function setKw(k: string, exclude = false) {
    cycle(kws, exKws, k, exclude)
    paintTile()
    paintKw()
    filter(state.q)
    if (window.scrollY > collapseAt())
      window.scrollTo({ top: collapseAt(), behavior: behavior() })
  }
  function excludeByMenu(event: MouseEvent) {
    const b = (event.target as Element).closest<HTMLButtonElement>(
      '[data-act="tile"], [data-act="keyword"]'
    )
    if (!b || !root.contains(b)) return
    event.preventDefault()
    if (b.disabled) return
    if (b.dataset.act === "tile") setTile(b.dataset.tile || "", true)
    else setKw(b.dataset.k || "", true)
  }
  function clearTiles() {
    if (!tiles.size && !exTiles.size) return
    tiles.clear()
    exTiles.clear()
    paintTile()
    filter(state.q)
  }
  function search(q: string) {
    if (q.trim() && (tiles.size || exTiles.size)) {
      tiles.clear()
      exTiles.clear()
      paintTile()
    }
    filter(q)
  }
  function clearAll() {
    tiles.clear()
    exTiles.clear()
    kws.clear()
    exKws.clear()
    paintTile()
    paintKw()
    filter("")
  }
  // 찾는 말에 형광 표시: 글자 마디를 나눠 <mark> 로 감싼다(다시 찾을 때 먼저 벗긴다)
  function clearMarks() {
    all("mark.hl").forEach((m) => {
      const p = m.parentNode
      if (!p) return
      p.replaceChild(document.createTextNode(m.textContent || ""), m)
      p.normalize()
    })
  }
  function markIn(el: HTMLElement, term: string, cls = "hl") {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const hits: Text[] = []
    for (let n = walker.nextNode(); n; n = walker.nextNode())
      if ((n.nodeValue || "").toLowerCase().includes(term)) hits.push(n as Text)
    for (let node of hits) {
      for (
        let i = (node.nodeValue || "").toLowerCase().indexOf(term);
        i >= 0;
        i = (node.nodeValue || "").toLowerCase().indexOf(term)
      ) {
        const hit = node.splitText(i)
        node = hit.splitText(term.length)
        const mark = document.createElement("mark")
        mark.className = cls
        mark.textContent = hit.nodeValue
        hit.replaceWith(mark)
      }
    }
  }
  function filter(q: string) {
    state.q = q
    const term = q.trim().toLowerCase()
    root.querySelectorAll<HTMLInputElement>(".q").forEach((input) => {
      if (input !== document.activeElement) input.value = q
    })
    let total = 0
    clearMarks()
    const filtered = picked()
    const texts = new Map<HTMLElement, string>()
    all(".item").forEach((item) =>
      texts.set(item, (item.textContent || "").toLowerCase())
    )
    all(".sec").forEach((section) => {
      let any = false
      section.querySelectorAll<HTMLElement>(".item").forEach((item) => {
        const text = texts.get(item) || ""
        const ok =
          condOK(item, text, tiles, kws) && (!term || text.includes(term))
        item.classList.toggle("hide", !ok)
        any ||= ok
        if (ok) total++
        if (ok && term) markIn(item, term)
        // 고른 키워드는 검색어(라임)와 구분되게 다른 색으로 표시한다
        if (ok) kws.forEach((k) => markIn(item, k.toLowerCase(), "hl kwhl"))
      })
      section
        .querySelectorAll<HTMLDetailsElement>("details.more")
        .forEach((d) => {
          const has = !!d.querySelector(".item:not(.hide)")
          if (term || filtered) d.open = has
          // 필터 중에는 걸린 소식이 없는 접힌 묶음(수집 원문 등)을 감춘다
          d.classList.toggle("hide", filtered && !has)
        })
      section.classList.toggle("hide", (!!term || filtered) && !any)
    })
    // 빈 화면 예방: 더하면 0건이 되는 키워드·칸은 눌리지 않게 흐리게 한다(눌린 것은 항상 누를 수 있다)
    const items = all(".item")
    const count = (ts: Set<string>, ks: Set<string>, withTerm: boolean) =>
      items.filter((item) => {
        const text = texts.get(item) || ""
        return (
          condOK(item, text, ts, ks) &&
          (!withTerm || !term || text.includes(term))
        )
      }).length
    const setDead = (b: HTMLElement, dead: boolean) => {
      b.classList.toggle("dead", dead)
      b.toggleAttribute("disabled", dead)
    }
    all('[data-act="keyword"]').forEach((b) => {
      const k = b.dataset.k || ""
      if (kws.has(k) || exKws.has(k)) return setDead(b, false)
      setDead(b, count(tiles, new Set(kws).add(k), true) === 0)
    })
    // 칸을 고르면 검색어는 비워지므로 검색어는 따지지 않는다
    all('[data-act="tile"]').forEach((b) => {
      const t = b.dataset.tile || ""
      if (tiles.has(t) || exTiles.has(t)) return setDead(b, false)
      setDead(b, count(new Set(tiles).add(t), kws, false) === 0)
    })
    // 걸린 소식이 하나도 없으면 빈 화면 대신 이유와 해제 단추를 보인다
    const sections = root.querySelector<HTMLElement>(".sections")
    let empty = root.querySelector<HTMLElement>(".sections > .empty")
    if (sections && (term || filtered) && !total) {
      if (!empty) {
        empty = document.createElement("div")
        empty.className = "empty clay"
        sections.prepend(empty)
      }
      const names = [
        ...Array.from(tiles).map((t) => `‘${esc(tileLabel(t))}’`),
        ...Array.from(kws).map((k) => `‘${esc(k)}’`),
      ]
      const what =
        (filtered && term) || exTiles.size || exKws.size
          ? "고른 조건에 맞는"
          : names.length === 1
          ? `${names[0]}에 해당하는`
          : names.length
          ? kwMode === "and"
            ? `${names.join("·")}에 모두 해당하는`
            : `${names.join("·")} 중 하나에 해당하는`
          : `‘${esc(q.trim())}’가 들어간`
      empty.innerHTML = `<p>${what} 소식이 없습니다.</p><button type="button" data-act="clear-all">필터 해제</button>`
    } else empty?.remove()
    // 모바일 필터 창의 걸린 소식 수와, 떠 있는 필터 단추의 켜짐 점
    const unit = index.sources.find((s) => s.key === doc.key)!.unit
    all(".flt-n").forEach((el) => (el.textContent = total + unit))
    root.classList.toggle("flt-on", !!term || filtered)
    all(".freset").forEach((b) =>
      b.toggleAttribute("disabled", !term && !filtered)
    )
    curSec = -1
    trackSection()
  }
  function drawCal() {
    all(".calBody").forEach((el) => (el.innerHTML = calHTML(index, state)))
  }
  function drawOpt() {
    all(".optBody").forEach((el) => (el.innerHTML = optHTML(state)))
  }
  // 제목만 보기일 때 제목을 키보드로도 펼칠 수 있게 단추 역할을 준다
  function syncTitles() {
    const on = state.opt.view === "titles"
    all(".sections .item > h3").forEach((h) => {
      if (on) {
        h.setAttribute("role", "button")
        h.tabIndex = 0
        h.setAttribute(
          "aria-expanded",
          String(!!h.parentElement?.classList.contains("open"))
        )
      } else {
        h.removeAttribute("role")
        h.removeAttribute("tabindex")
        h.removeAttribute("aria-expanded")
      }
    })
  }
  function toggleItem(h: HTMLElement) {
    const item = h.parentElement
    if (!item) return
    item.classList.toggle("open")
    h.setAttribute("aria-expanded", String(item.classList.contains("open")))
  }
  function applyOpt(keep: boolean) {
    const anchor = keep
      ? all(".sections .item:not(.hide)").find(
          (e) => e.getBoundingClientRect().bottom > innerHeight * 0.3
        )
      : undefined
    const before = anchor?.getBoundingClientRect().top || 0
    const html = document.documentElement
    html.style.setProperty("--bf-fs", state.opt.fs + "px")
    html.style.setProperty("--bf-lh", state.opt.lh)
    html.style.setProperty("--bf-mw", state.opt.mw)
    html.classList.toggle("bf-titles", state.opt.view === "titles")
    html.classList.toggle("bf-no-kw", state.opt.kw === "off")
    root.classList.toggle("titles", state.opt.view === "titles")
    syncTitles()
    root.classList.toggle("no-kw", state.opt.kw === "off")
    if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - before)
    curSec = -1
    trackSection()
  }
  // 보기 설정 값 바꾸기: 알약은 날짜 줄처럼 거리에 따라 380~560ms 동안 미끄러진다
  function setOpt(key: string, i: number) {
    const o = OPTS[key],
      from = o.vals.indexOf(state.opt[key])
    if (i < 0 || i >= o.vals.length || i === from) return
    state.opt[key] = o.vals[i]
    try {
      localStorage.setItem(STORE, JSON.stringify(state.opt))
    } catch {}
    const dur = Math.min(380 + 60 * Math.abs(i - from), 560)
    all(`.tog[data-k="${key}"]`).forEach((t) => {
      t.style.setProperty("--dur", `${dur}ms`)
      t.style.setProperty("--i", String(i))
      t.querySelectorAll(".l").forEach((l, j) => {
        l.classList.toggle("on", j === i)
        if (l.getAttribute("role") === "radio")
          l.setAttribute("aria-checked", String(j === i))
      })
      if (o.vals.length < 3)
        t.setAttribute(
          "aria-label",
          `${o.label}: ${o.names[i]}. 누르면 다음 값`
        )
    })
    all(`.arr[data-k="${key}"]`).forEach((b) =>
      b.toggleAttribute(
        "disabled",
        Number(b.dataset.d) < 0 ? i <= 0 : i >= o.vals.length - 1
      )
    )
    applyOpt(true)
  }
  function closeSheet() {
    const sheet = one("#sheet")
    sheet.classList.remove("open")
    sheet.setAttribute("aria-hidden", "true")
    sheet.setAttribute("inert", "")
    returnFocus?.focus({ preventScroll: true })
  }
  function openSheet(tab: string) {
    const sheet = one("#sheet")
    if (!sheet.classList.contains("open"))
      returnFocus = document.activeElement as HTMLElement
    state.sheet = tab
    one("#sheetTabs").innerHTML = [
      ["flt", "필터"],
      ["cal", "날짜"],
      ["opt", "보기 설정"],
    ]
      .map(
        ([k, l]) =>
          `<button class="${
            k === tab ? "on" : ""
          }" data-act="sheet" data-tab="${k}" aria-pressed="${
            k === tab
          }">${l}</button>`
      )
      .join("")
    one("#sheetBody").innerHTML =
      tab === "flt"
        ? `<div class="fltBody">${fltHTML(index, doc)}</div>`
        : tab === "cal"
        ? `<div class="calBody">${calHTML(index, state)}</div>`
        : `<div class="optBody">${optHTML(state)}</div>`
    // 필터 탭을 새로 그렸으면 눌림·흐림 상태와 소식 수를 다시 맞춘다
    if (tab === "flt") {
      paintTile()
      paintKw()
      filter(state.q)
    }
    sheet.removeAttribute("inert")
    sheet.classList.add("open")
    sheet.setAttribute("aria-hidden", "false")
    one(".panel").focus({ preventScroll: true })
  }
  // 날짜 줄은 회전 띠(캐러셀)처럼 움직인다. 바뀌기 전 단추 자리를 재 두고, 새 줄을 그린 뒤
  // 모든 단추를 같은 거리만큼 되돌려 놓았다가 한꺼번에 제자리로 밀어 준다(줄이 한 덩어리로 움직임).
  // 줄 밖으로 나가는 옛 날짜는 복제본을 잠깐 붙여 같이 밀려 나가게 하고, 먹색 알약은 따로 옛 자리에서 새 자리로 간다.
  // 가까운 날(1~3칸)은 실제 거리만큼, 먼 날은 거리의 로그만큼만(최대 9칸) 밀어 중간 날짜는 건너뛴다.
  type StripSnap = {
    pos: Map<string, DOMRect>
    els: Map<string, HTMLElement>
    on?: DOMRect
  }
  function snapStrip(): StripSnap | null {
    const strip = root.querySelector<HTMLElement>(".dates")
    if (!strip) return null
    const pos = new Map<string, DOMRect>(),
      els = new Map<string, HTMLElement>()
    let on: DOMRect | undefined
    strip.querySelectorAll<HTMLElement>("button[data-date]").forEach((b) => {
      if (!b.offsetWidth) return
      const r = b.getBoundingClientRect()
      pos.set(b.dataset.date!, r)
      els.set(b.dataset.date!, b.cloneNode(true) as HTMLElement)
      if (b.classList.contains("on")) on = r
    })
    return { pos, els, on }
  }
  function slideStrip(prev: StripSnap | null, dist: number, dir: number) {
    const strip = root.querySelector<HTMLElement>(".dates")
    if (!strip || !prev || reduced()) return []
    const btns = [
      ...strip.querySelectorAll<HTMLElement>("button[data-date]"),
    ].filter((b) => b.offsetWidth)
    if (!btns.length) return []
    // 자리 재기는 움직임을 걸기 전에 모두 끝낸다(걸고 나면 rect 에 이동이 섞인다)
    const sr = strip.getBoundingClientRect()
    const on = btns.find((b) => b.classList.contains("on"))
    const nr = on?.getBoundingClientRect()
    const rowTop = btns[0].offsetTop,
      rowH = btns[0].offsetHeight
    const itemW = sr.width / btns.length
    const common = btns.find((b) => prev.pos.has(b.dataset.date!))
    const far = dist > 3 || !common
    const lg = Math.log2(Math.max(dist, 1))
    const dx = far
      ? dir * itemW * Math.min(Math.max(dist, 3), 4 + lg, 9)
      : prev.pos.get(common!.dataset.date!)!.left -
        common!.getBoundingClientRect().left
    // 끊김 없이 한 번에 미끄러진다. 가까운 날은 부드럽게 가속·감속, 먼 날은 빠르게 출발해 길게 감속하며 멈춘다
    const duration = far
      ? Math.min(600 + 40 * lg, 760)
      : Math.min(380 + 60 * Math.max(dist, 1), 560)
    const easing = far
      ? "cubic-bezier(0.16, 1, 0.3, 1)"
      : "cubic-bezier(0.4, 0, 0.2, 1)"
    const ticks = (frame: (p: number) => Keyframe): Keyframe[] => [
      frame(0),
      frame(1),
    ]
    const row = ticks((p) => ({ transform: `translateX(${dx * (1 - p)}px)` }))
    const anims: Animation[] = []
    const clones: HTMLElement[] = []
    // 줄 밖으로 나가는 옛 날짜: 옛 자리에서 시작해 같은 거리만큼 밀려 나간다
    prev.pos.forEach((r, d) => {
      if (btns.some((b) => b.dataset.date === d)) return
      const c = prev.els.get(d)!
      c.removeAttribute("data-act")
      c.removeAttribute("aria-current")
      c.setAttribute("aria-hidden", "true")
      c.tabIndex = -1
      if (!far) c.classList.remove("on")
      Object.assign(c.style, {
        position: "absolute",
        left: `${r.left - sr.left - dx}px`,
        top: `${rowTop}px`,
        width: `${r.width}px`,
        height: `${rowH}px`,
        margin: "0",
        boxSizing: "border-box",
        pointerEvents: "none",
      })
      strip.appendChild(c)
      clones.push(c)
    })
    for (const el of [...btns, ...clones])
      anims.push(el.animate(row, { duration, easing }))
    // 먹색 알약: 가까우면 옛 자리에서 새 자리로, 멀면 새 줄과 함께 들어온다
    let ind: HTMLElement | null = null
    if (on && nr && (far || prev.on)) {
      ind = document.createElement("span")
      ind.className = "ind"
      Object.assign(ind.style, {
        left: `${nr.left - sr.left}px`,
        top: `${rowTop}px`,
        width: `${nr.width}px`,
        height: `${nr.height}px`,
      })
      strip.prepend(ind)
      const fromX = far ? dx : prev.on!.left - nr.left
      const fromW = far ? nr.width : prev.on!.width
      anims.push(
        ind.animate(
          ticks((p) => ({
            transform: `translateX(${fromX * (1 - p)}px)`,
            width: `${fromW + (nr.width - fromW) * p}px`,
          })),
          { duration, easing }
        )
      )
      // 알약이 지나가는 동안 글자색은 알약이 거의 도착했을 때 바꾼다(밝은 바탕에 흰 글자가 뜨지 않게)
      const plain = getComputedStyle(btns.find((b) => b !== on) || on).color
      const inv = getComputedStyle(on).color
      anims.push(
        on.animate(
          [
            { background: "transparent", boxShadow: "none", color: plain },
            { color: plain, offset: 0.6 },
            { background: "transparent", boxShadow: "none", color: inv },
          ],
          { duration, easing: "linear" }
        )
      )
      const old = btns.find(
        (b) =>
          b !== on &&
          b.dataset.date &&
          prev.on &&
          prev.pos.get(b.dataset.date) === prev.on
      )
      if (old && !far)
        anims.push(
          old.animate(
            [{ color: inv }, { color: plain, offset: 0.4 }, { color: plain }],
            { duration, easing: "linear" }
          )
        )
    }
    anims.forEach((a) => a.pause())
    Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
      clones.forEach((c) => c.remove())
      ind?.remove()
    })
    return anims
  }
  type TabSnap = {
    left: number
    top: number
    width: number
    height: number
    index: number
  }
  function snapTabs(): TabSnap | null {
    const strip = root.querySelector<HTMLElement>(".srcs")
    const buttons = Array.from(
      strip?.querySelectorAll<HTMLElement>(":scope > button") ?? []
    )
    const on = buttons.find((button) => button.classList.contains("on"))
    return on
      ? {
          left: on.offsetLeft,
          top: on.offsetTop,
          width: on.offsetWidth,
          height: on.offsetHeight,
          index: buttons.indexOf(on),
        }
      : null
  }
  function slideTabs(prev: TabSnap | null) {
    const strip = root.querySelector<HTMLElement>(".srcs")
    if (!strip || !prev || reduced()) return []
    const buttons = Array.from(
      strip.querySelectorAll<HTMLElement>(":scope > button")
    )
    const on = buttons.find((button) => button.classList.contains("on"))
    if (!on || !on.offsetWidth) return []
    const clip = (rect: Omit<TabSnap, "index">) =>
      `inset(${rect.top}px ${strip.clientWidth - rect.left - rect.width}px ${
        strip.clientHeight - rect.top - rect.height
      }px ${rect.left}px round 999px)`
    const layer = document.createElement("span")
    layer.className = "tabs-ind"
    layer.setAttribute("aria-hidden", "true")
    buttons.forEach((button) => {
      const copy = document.createElement("span")
      const style = getComputedStyle(button)
      copy.innerHTML = button.innerHTML
      Object.assign(copy.style, {
        left: `${button.offsetLeft}px`,
        top: `${button.offsetTop}px`,
        width: `${button.offsetWidth}px`,
        height: `${button.offsetHeight}px`,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        gap: style.gap,
      })
      layer.append(copy)
    })
    const to = clip({
      left: on.offsetLeft,
      top: on.offsetTop,
      width: on.offsetWidth,
      height: on.offsetHeight,
    })
    layer.style.clipPath = to
    strip.classList.add("tabs-sliding")
    strip.append(layer)
    const distance = Math.abs(buttons.indexOf(on) - prev.index)
    const animation = layer.animate(
      [{ clipPath: clip(prev) }, { clipPath: to }],
      {
        duration: 380 + Math.min(3, Math.max(0, distance - 1)) * 60,
        easing: "cubic-bezier(.2,0,0,1)",
      }
    )
    animation.pause()
    animation.finished
      .catch(() => {})
      .finally(() => {
        layer.remove()
        strip.classList.remove("tabs-sliding")
      })
    return [animation]
  }
  async function go(src: string, date: string) {
    if (navigating || (src === doc.key && date === doc.date)) {
      closeSheet()
      return
    }
    navigating = true
    const collapsed = collapseAt() > 0 && window.scrollY >= collapseAt() - 2,
      keepY = window.scrollY
    closeSheet()
    // 데이터가 늦으면(0.15초 넘게) 본문을 살짝 흐리게 해 눌렸다는 것을 알린다
    root.classList.add("loading")
    root.setAttribute("aria-busy", "true")
    await preload(src, date)
    const dates = sourceDates(index, src)
    const from = dates.indexOf(doc.date),
      to = dates.indexOf(date)
    const dist = from < 0 || to < 0 ? 0 : Math.abs(to - from)
    const prev = snapStrip()
    const prevTabs = src !== doc.key ? snapTabs() : null
    let slides: Animation[] = []
    const update = async () => {
      const completed = await show(src, date)
      if (!completed) return
      // 새 줄을 그린 즉시 출발 자리에 세워 두고(멈춤), 화면 전환이 보이기 시작할 때 함께 출발한다
      slides = [
        ...slideStrip(prev, dist, to >= from ? 1 : -1),
        ...slideTabs(prevTabs),
      ]
      await afterRouteRender()
      const next = document.querySelector<HTMLElement>(".bf")
      const at = Number(next?.dataset.collapse) || 0
      window.scrollTo(0, collapsed ? at : Math.min(keepY, at))
      window.dispatchEvent(new Event("scroll"))
      await afterRouteRender()
    }
    try {
      if (canAnimateTransition()) {
        document.documentElement.classList.add("briefingtx")
        const transition = (document as TransitionDocument)
          .startViewTransition!(update)
        transition.ready
          .then(() => slides.forEach((a) => a.play()))
          .catch(() => slides.forEach((a) => a.play()))
        await transition.finished.catch(() => {})
      } else {
        await update()
        slides.forEach((a) => a.play())
      }
    } catch {
      /* 취소된 라우트는 현재 화면을 유지한다. */
    } finally {
      document.documentElement.classList.remove("briefingtx")
      root.classList.remove("loading")
      root.removeAttribute("aria-busy")
      navigating = false
    }
  }
  // ── 기간으로 찾기 ──
  const dlg = root.querySelector<HTMLDialogElement>("#rangeDlg")
  let rs: RangeState = { y: 0, m: 0, start: "", end: "" }
  let runId = 0
  const monthsFor = (end: string) => {
    const d = new Date(end + "T00:00")
    d.setDate(1)
    d.setMonth(d.getMonth() - 1)
    return { y: d.getFullYear(), m: d.getMonth() }
  }
  const dayLabel = (d: string) =>
    `${d.slice(5)} (${WD[new Date(d + "T00:00").getDay()]})`
  function drawRange() {
    if (!dlg) return
    const focused = (document.activeElement as HTMLElement | null)?.dataset?.d
    one("#rCal").innerHTML = rangeCalHTML(index, state.src, state.today, rs)
    const n = sourceDates(index, state.src).filter(
      (d) => d >= rs.start && d <= rs.end
    ).length
    one("#rSum").textContent =
      rs.start && rs.end
        ? `${dayLabel(rs.start)} → ${dayLabel(rs.end)} · 수집본 ${n}일`
        : rs.start
        ? `${dayLabel(
            rs.start
          )} 골랐음 · 다른 날을 누르면 그 사이가 기간이 됩니다(최대 ${RANGE_MAX_DAYS}일)`
        : "첫날을 고르세요"
    ;(one("#rRun") as HTMLButtonElement).disabled = !(rs.start && rs.end)
    if (focused)
      dlg.querySelector<HTMLElement>(`[data-d="${focused}"]`)?.focus()
  }
  function openRange() {
    if (!dlg) return
    const memo = rangeMemo[state.src]
    const input = one("#rq") as HTMLInputElement
    if (memo) {
      rs = { ...memo.r }
      input.value = memo.q
    } else {
      const end = state.date
      rs = { ...monthsFor(end), start: addDays(end, -6), end }
      input.value = state.q
      one("#rRes").innerHTML = ""
    }
    one("#rSrc").textContent =
      index.sources.find((s) => s.key === state.src)?.tab || ""
    one("#rPre").innerHTML = rangePresetHTML()
    drawRange()
    dlg.showModal()
    input.focus()
    if (memo) void runRange()
  }
  function pickDay(d: string) {
    if (!d) return
    // 두 번 누르면 순서와 상관없이 앞선 날이 첫날, 뒤 날이 끝날이 된다. 세 번째는 새로 시작
    if (!rs.start || rs.end) rs = { ...rs, start: d, end: "" }
    else
      rs = d < rs.start ? { ...rs, start: d, end: rs.start } : { ...rs, end: d }
    drawRange()
  }
  function preset(v: string) {
    const end = state.today
    const start =
      v === "month" ? end.slice(0, 8) + "01" : addDays(end, -(Number(v) - 1))
    rs = { ...monthsFor(end), start, end }
    drawRange()
    void runRange()
  }
  async function runRange() {
    if (!rs.start || !rs.end) return
    const id = ++runId
    const q = (one("#rq") as HTMLInputElement).value.trim()
    rangeMemo[state.src] = { r: { ...rs }, q }
    const res = one("#rRes")
    const dates = sourceDates(index, state.src)
      .filter((d) => d >= rs.start && d <= rs.end)
      .reverse()
    if (!dates.length) {
      res.innerHTML = '<p class="rnote">이 기간에는 수집본이 없습니다.</p>'
      return
    }
    res.innerHTML = `<p class="rnote" id="rProg">0 / ${dates.length}일 불러오는 중…</p>`
    const got: (BriefingDoc | null)[] = []
    let next = 0,
      done = 0
    await Promise.all(
      Array.from({ length: Math.min(6, dates.length) }, async () => {
        while (next < dates.length) {
          const i = next++
          got[i] = await load(state.src, dates[i])
          done++
          const prog = root.querySelector("#rProg")
          if (prog && id === runId)
            prog.textContent = `${done} / ${dates.length}일 불러오는 중…`
        }
      })
    )
    if (id !== runId || disposed) return
    const term = q.toLowerCase(),
      LIMIT = 300
    let total = 0,
      shown = 0,
      body = ""
    got.forEach((d, i) => {
      if (!d) return
      const hits: string[] = []
      for (const sec of d.sections)
        for (const c of cardsIn(sec.blocks)) {
          const title = stripTags(c.title)
          const rest = [
            ...c.fields.map((f) => stripTags(f[1])),
            c.body ? stripTags(c.body) : "",
            ...c.notes.map(stripTags),
          ]
            .filter(Boolean)
            .join(" · ")
          const text = [title, c.kind, c.svc, rest].join(" ").toLowerCase()
          if (term && !text.includes(term)) continue
          total++
          if (shown >= LIMIT) continue
          shown++
          hits.push(
            `<button type="button" class="ritem" data-act="range-go" data-date="${
              dates[i]
            }" data-k="${esc(cardKey(c))}"><span class="rk">${escH(
              c.kind || sec.name
            )}</span><b>${markText(title, q)}</b>${
              rest
                ? `<span class="rs">${markText(snippet(rest, q), q)}</span>`
                : ""
            }</button>`
          )
        }
      if (hits.length)
        body += `<section class="rday"><h4>${dayLabel(
          dates[i]
        )}<span class="mono">${hits.length}건</span></h4>${hits.join(
          ""
        )}</section>`
    })
    res.innerHTML = total
      ? `<p class="rnote">${dates.length}일에서 <b>${total}건</b>${
          q ? ` · ‘${escH(q)}’` : ""
        }${total > shown ? ` · 앞 ${shown}건만 표시` : ""}</p>${body}`
      : `<p class="rnote">${
          q ? `‘${escH(q)}’가 들어간 소식이 없습니다.` : "소식이 없습니다."
        }</p>`
  }
  // 기간 찾기 결과를 누르면 그 날짜로 간 뒤 그 소식 자리까지 내려간다
  function rangeGo(date: string, key: string) {
    if (!date) return
    const q = rangeMemo[state.src]?.q || ""
    dlg?.close()
    if (date === doc.date && state.src === doc.key) {
      clearTiles()
      search(q)
      if (!key || !focusItem(key, 0))
        window.scrollTo({ top: collapseAt(), behavior: behavior() })
      return
    }
    if (q) sessionStorage.setItem(PENDING_Q, q)
    // 새 화면의 전환이 다 끝난 뒤에 그 화면(다음 컨트롤러)에게 소식 자리로 가라고 알린다
    void go(state.src, date).then(() => {
      if (key) window.dispatchEvent(new CustomEvent(FOCUS_EV, { detail: key }))
    })
  }
  function titleKey(event: KeyboardEvent) {
    const h = (event.target as HTMLElement).closest?.<HTMLElement>(
      '.sections .item > h3[role="button"]'
    )
    if (h && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault()
      toggleItem(h)
    }
  }
  function rangeKey(event: KeyboardEvent) {
    if (event.key === "Enter" && (event.target as HTMLElement).id === "rq") {
      event.preventDefault()
      void runRange()
    }
  }
  function rangeBackdrop(event: MouseEvent) {
    if (event.target === dlg) dlg?.close()
  }
  dlg?.addEventListener("keydown", rangeKey)
  dlg?.addEventListener("click", rangeBackdrop)

  // 소식 안 이미지(링크로 감싼 그림)는 새 탭 대신 탭 안 창으로 크게 본다
  const IMG_URL = /\.(png|jpe?g|gif|webp|avif|svg)(\?|#|$)/i
  function openImage(event: MouseEvent) {
    if (!(event.target instanceof Element)) return false
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey)
      return false
    const a = event.target.closest<HTMLAnchorElement>("a[href]")
    const thumb = a?.querySelector("img")
    if (!a || !thumb || !root.contains(a) || !IMG_URL.test(a.href)) return false
    event.preventDefault()
    openImageViewer(a.href, thumb.alt)
    return true
  }

  function handle(event: Event) {
    if (!(event.target instanceof Element)) return
    if (event.type === "click" && openImage(event as MouseEvent)) return
    if (
      event.type === "click" &&
      state.opt.view === "titles" &&
      !event.target.closest("a")
    ) {
      const h = event.target.closest<HTMLElement>(".sections .item > h3")
      if (h && root.contains(h)) return toggleItem(h)
    }
    const el = event.target.closest<HTMLElement>("[data-act]")
    if (!el || !root.contains(el)) return
    const act = el.dataset.act
    if (event.type === "input") {
      if (act === "filter") search((el as HTMLInputElement).value)
      return
    }
    if (event.type === "change") {
      if (act === "year" || act === "month") {
        state.cal[act === "year" ? 0 : 1] = Number(
          (el as HTMLSelectElement).value
        )
        drawCal()
      }
      return
    }
    if (event.type !== "click") return
    if (["filter", "year", "month"].includes(act || "")) return
    event.preventDefault()
    if (act === "go") {
      const src = el.dataset.src || state.src,
        date = el.dataset.date || closestDate(index, src, state.date)
      if (date) void go(src, date)
    } else if (act === "tile") setTile(el.dataset.tile || "")
    else if (act === "keyword") {
      const k = el.dataset.k || ""
      setKw(k)
    } else if (act === "kw-mode") {
      // 다른 토글처럼 어느 쪽을 눌러도 반대쪽으로 바뀐다
      kwMode = kwMode === "and" ? "or" : "and"
      paintKw()
      filter(state.q)
    } else if (act === "clear-all") clearAll()
    else if (act === "jump") {
      // 칸 필터가 걸려 있으면 풀고 그 분야로 간다. 찾기로 그 분야가 숨었으면 찾기도 푼다
      clearTiles()
      const sec = root.querySelector<HTMLElement>("#sec-" + el.dataset.i)
      if (sec?.classList.contains("hide")) clearAll()
      sec?.scrollIntoView({ behavior: behavior() })
    } else if (act === "range-open") openRange()
    else if (act === "range-close") dlg?.close()
    else if (act === "range-day") pickDay(el.dataset.d || "")
    else if (act === "range-month") {
      const d = new Date(rs.y, rs.m + Number(el.dataset.delta), 1)
      rs.y = d.getFullYear()
      rs.m = d.getMonth()
      drawRange()
    } else if (act === "range-preset") preset(el.dataset.v || "")
    else if (act === "range-clear") {
      rs = { ...rs, start: "", end: "" }
      one("#rRes").innerHTML = ""
      drawRange()
    } else if (act === "range-run") void runRange()
    else if (act === "range-go")
      rangeGo(el.dataset.date || "", el.dataset.k || "")
    else if (act === "top") window.scrollTo({ top: 0, behavior: behavior() })
    else if (act === "month-shift") {
      const d = new Date(
        state.cal[0],
        state.cal[1] + Number(el.dataset.delta),
        1
      )
      state.cal = [d.getFullYear(), d.getMonth()]
      drawCal()
    } else if (act === "cycle") {
      const o = OPTS[el.dataset.k!]
      setOpt(
        el.dataset.k!,
        (o.vals.indexOf(state.opt[el.dataset.k!]) + 1) % o.vals.length
      )
    } else if (act === "opt-set") setOpt(el.dataset.k!, Number(el.dataset.i))
    else if (act === "opt-step") {
      const o = OPTS[el.dataset.k!]
      setOpt(
        el.dataset.k!,
        o.vals.indexOf(state.opt[el.dataset.k!]) + Number(el.dataset.d)
      )
    } else if (act === "reset") {
      Object.entries(OPTS).forEach(([k, o]) => (state.opt[k] = o.def))
      try {
        localStorage.removeItem(STORE)
      } catch {}
      drawOpt()
      applyOpt(true)
    } else if (act === "sheet") openSheet(el.dataset.tab || "cal")
    else if (act === "close") closeSheet()
  }
  function keydown(event: KeyboardEvent) {
    if (!one("#sheet").classList.contains("open")) return
    if (event.key === "Escape") {
      event.preventDefault()
      closeSheet()
    }
    if (event.key === "Tab") {
      const focusable = all(
        ".panel button:not(:disabled), .panel select, .panel [href]"
      )
      const first = focusable[0],
        last = focusable[focusable.length - 1]
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === one(".panel"))
      ) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "{}")
    Object.entries(OPTS).forEach(([k, o]) => {
      if (o.vals.includes(saved?.[k])) state.opt[k] = saved[k]
    })
  } catch {}
  one("#srcbar").innerHTML = barHTML(index, state)
  one("#sheet").setAttribute("inert", "")
  measureStack()
  measureHero()
  drawOpt()
  applyOpt(false)
  onScroll()
  try {
    sessionStorage.setItem(
      "wwhalefe-briefing-last",
      briefingURL(doc.key, doc.date)
    )
  } catch {}
  const dates = sourceDates(index, doc.key),
    at = dates.indexOf(doc.date)
  // 앞뒤 날짜와 같은 날의 다른 출처는 미리 받아 둔다
  const prefetch: [string, string][] = [dates[at - 1], dates[at + 1]]
    .filter(Boolean)
    .map((date) => [doc.key, date])
  index.sources.forEach((s) => {
    if (
      s.key !== doc.key &&
      Object.prototype.hasOwnProperty.call(index.dates[s.key] || {}, doc.date)
    )
      prefetch.push([s.key, doc.date])
  })
  prefetch.forEach(([src, date]) => void preload(src, date))
  // 날짜·출처 단추에 손가락·마우스가 올라가면 그 데이터도 먼저 받는다
  function warm(event: Event) {
    if (!(event.target instanceof Element)) return
    const el = event.target.closest<HTMLElement>('[data-act="go"]')
    if (!el || !root.contains(el)) return
    const src = el.dataset.src || state.src,
      date = el.dataset.date || closestDate(index, src, state.date)
    if (date) void preload(src, date)
  }
  // 그 소식으로 보이게 내려가 잠깐 빛낸다. 못 찾으면 false
  function focusItem(key: string, delay: number) {
    const item = all(".sections .item").find((e) => e.dataset.k === key)
    if (!item) return false
    for (let p = item.parentElement; p && p !== root; p = p.parentElement)
      if (p instanceof HTMLDetailsElement) p.open = true
    if (state.opt.view === "titles") item.classList.add("open")
    window.setTimeout(() => {
      if (disposed) return
      // 접힌 머리 아래 보이는 칸 안에 놓는다: 들어가면 그 칸 가운데, 길면 머리 바로 아래에 윗변을 맞춘다
      const top = STACK + HMIN + 12,
        room = window.innerHeight - top - 16,
        r = item.getBoundingClientRect()
      const y =
        window.scrollY +
        r.top -
        top -
        (r.height < room ? (room - r.height) / 2 : 0)
      window.scrollTo({
        top: Math.max(y, collapseAt()),
        behavior: behavior(),
      })
      window.setTimeout(
        () => {
          item.classList.add("focus")
          window.setTimeout(() => item.classList.remove("focus"), 2600)
        },
        reduced() ? 0 : 550
      )
    }, delay)
    return true
  }
  // 다른 날 브리핑의 '다룬 공지' 링크로 왔으면(?focus=소식 열쇠) 그 소식으로 간다
  const focusKey = new URLSearchParams(location.search).get("focus")
  if (focusKey) focusItem(focusKey, 300)
  // 기간 찾기 결과에서 넘어온 경우(앞 화면이 전환을 마치고 알려 준다)
  const onFocusEv = (e: Event) => {
    const key = (e as CustomEvent<string>).detail
    if (!disposed && key) focusItem(key, 0)
  }
  window.addEventListener(FOCUS_EV, onFocusEv)
  // 기간 찾기 결과에서 넘어왔으면 그 찾는 말을 이어서 건다
  const pendingQ = sessionStorage.getItem(PENDING_Q)
  if (pendingQ) {
    sessionStorage.removeItem(PENDING_Q)
    search(pendingQ)
  }
  root.addEventListener("pointerover", warm, { passive: true })
  root.addEventListener("pointerdown", warm, { passive: true })
  root.addEventListener("click", handle)
  root.addEventListener("contextmenu", excludeByMenu)
  root.addEventListener("input", handle)
  root.addEventListener("change", handle)
  root.addEventListener("keydown", keydown)
  root.addEventListener("keydown", titleKey)
  window.addEventListener("scroll", onScroll, { passive: true })
  window.addEventListener("resize", resize)
  const observer = new ResizeObserver(() => {
    if (!disposed) resize()
  })
  observer.observe(one("#srcbar"))
  document.fonts?.ready.then(() => {
    if (!disposed) resize()
  })
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener(FOCUS_EV, onFocusEv)
    dlg?.removeEventListener("keydown", rangeKey)
    dlg?.removeEventListener("click", rangeBackdrop)
    if (dlg?.open) dlg.close()
    root.removeEventListener("pointerover", warm)
    root.removeEventListener("pointerdown", warm)
    root.removeEventListener("click", handle)
    root.removeEventListener("contextmenu", excludeByMenu)
    root.removeEventListener("input", handle)
    root.removeEventListener("change", handle)
    root.removeEventListener("keydown", keydown)
    root.removeEventListener("keydown", titleKey)
    window.removeEventListener("scroll", onScroll)
    window.removeEventListener("resize", resize)
  }
}
