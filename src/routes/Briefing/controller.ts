import { BriefingProps } from "src/libs/briefing/types"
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
import { barHTML, calHTML, optHTML, initialState, OPTS, STORE } from "./render"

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
}
export function mountBriefing(
  root: HTMLElement,
  { index, doc, preload, show }: Options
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
    // 접힌 머리의 작은 칸 필터는 보일 때만 누를 수 있다
    root.querySelector<HTMLElement>("#mini")?.toggleAttribute("inert", p < 0.6)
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
    HMIN =
      parseFloat(getComputedStyle(root).getPropertyValue("--hmin")) *
        parseFloat(getComputedStyle(document.documentElement).fontSize) || 56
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
  // 요약 칸 필터: "f:번호"(요약 칸) 또는 "s:번호"(분야). 빈 값이면 없음
  let tile = ""
  const tileOK = (item: HTMLElement) => {
    if (!tile) return true
    const [kind, v] = tile.split(":")
    if (kind === "s") return item.closest<HTMLElement>(".sec")?.dataset.i === v
    return (item.dataset.f || "").split(" ").includes(v)
  }
  function paintTile() {
    all('[data-act="tile"]').forEach((b) =>
      b.setAttribute("aria-pressed", String(!!tile && b.dataset.tile === tile))
    )
    all(".tiles").forEach((t) => t.classList.toggle("has-on", !!tile))
    root.classList.toggle("tile-on", !!tile)
  }
  const tileLabel = () =>
    root.querySelector<HTMLElement>(`.tiles [data-tile="${tile}"] .k`)
      ?.textContent || ""
  // 필터는 한 번에 하나만 건다. 칸을 고르면 검색어를 비우고, 검색어를 넣으면 칸 필터를 푼다.
  // (둘을 함께 걸면 겹치는 소식이 없어 본문이 통째로 비는 일이 생겼다)
  function setTile(next: string) {
    tile = tile === next ? "" : next
    paintTile()
    filter(tile ? "" : state.q)
    // 본문이 머리 아래로 지나가 있었다면 걸러진 목록의 첫머리로 올린다
    if (window.scrollY > collapseAt())
      window.scrollTo({ top: collapseAt(), behavior: behavior() })
  }
  function search(q: string) {
    if (q.trim() && tile) {
      tile = ""
      paintTile()
    }
    filter(q)
  }
  function clearAll() {
    tile = ""
    paintTile()
    filter("")
  }
  function filter(q: string) {
    state.q = q
    const term = q.trim().toLowerCase()
    root.querySelectorAll<HTMLInputElement>(".q").forEach((input) => {
      if (input !== document.activeElement) input.value = q
    })
    let total = 0
    all(".sec").forEach((section) => {
      let any = false
      section.querySelectorAll<HTMLElement>(".item").forEach((item) => {
        const ok =
          tileOK(item) &&
          (!term || (item.textContent || "").toLowerCase().includes(term))
        item.classList.toggle("hide", !ok)
        any ||= ok
        if (ok) total++
      })
      section
        .querySelectorAll<HTMLDetailsElement>("details.more")
        .forEach((d) => {
          const has = !!d.querySelector(".item:not(.hide)")
          if (term || tile) d.open = has
          // 필터 중에는 걸린 소식이 없는 접힌 묶음(수집 원문 등)을 감춘다
          d.classList.toggle("hide", !!tile && !has)
        })
      section.classList.toggle("hide", (!!term || !!tile) && !any)
    })
    // 걸린 소식이 하나도 없으면 빈 화면 대신 이유와 해제 단추를 보인다
    const sections = root.querySelector<HTMLElement>(".sections")
    let empty = root.querySelector<HTMLElement>(".sections > .empty")
    if (sections && (term || tile) && !total) {
      if (!empty) {
        empty = document.createElement("div")
        empty.className = "empty clay"
        sections.prepend(empty)
      }
      const what = tile
        ? `‘${esc(tileLabel())}’에 해당하는`
        : `‘${esc(q.trim())}’가 들어간`
      empty.innerHTML = `<p>${what} 소식이 없습니다.</p><button type="button" data-act="clear-all">필터 해제</button>`
    } else empty?.remove()
    curSec = -1
    trackSection()
  }
  function drawCal() {
    all(".calBody").forEach((el) => (el.innerHTML = calHTML(index, state)))
  }
  function drawOpt() {
    all(".optBody").forEach((el) => (el.innerHTML = optHTML(state)))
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
    root.classList.toggle("no-kw", state.opt.kw === "off")
    if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - before)
    curSec = -1
    trackSection()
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
      tab === "cal"
        ? `<div class="calBody">${calHTML(index, state)}</div>`
        : `<div class="optBody">${optHTML(state)}</div>`
    sheet.removeAttribute("inert")
    sheet.classList.add("open")
    sheet.setAttribute("aria-hidden", "false")
    one(".panel").focus({ preventScroll: true })
  }
  // 날짜 줄은 회전 띠(캐러셀)처럼 움직인다. 바뀌기 전 단추 자리를 재 두고, 새 줄을 그린 뒤
  // 모든 단추를 같은 거리만큼 되돌려 놓았다가 한꺼번에 제자리로 밀어 준다(줄이 한 덩어리로 움직임).
  // 줄 밖으로 나가는 옛 날짜는 복제본을 잠깐 붙여 같이 밀려 나가게 하고, 먹색 알약은 따로 옛 자리에서 새 자리로 간다.
  // 움직임은 시계 용두를 돌릴 때처럼 한 칸씩 '딸깍' 걸리며 간다(칸마다 빠르게 출발해 단단히 멈춤).
  // 가까운 날(1~3칸)은 칸 수만큼 또박또박, 먼 날은 거리의 로그만큼만(최대 9칸) 돌리되 처음엔 빠르게 돌다
  // 끝으로 갈수록 칸 간격이 벌어지며 느려지고, 마지막 칸에서 살짝 넘쳤다 제자리에 걸린다.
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
    // 칸 수와 칸마다의 출발 시각: 먼 날은 감속 곡선(1-(1-t)^3)의 역으로 시각을 잡아 칸 간격이 점점 벌어진다
    const n = Math.max(
      1,
      Math.round(
        far
          ? Math.min(Math.max(dist, 3), 4 + lg, 9)
          : Math.max(dist, Math.round(Math.abs(dx) / itemW))
      )
    )
    const duration = far ? Math.min(560 + 30 * n, 820) : 250 + 150 * n
    const at = (k: number) => (far ? 1 - Math.pow(1 - k / n, 1 / 3) : k / n)
    const TICK = "cubic-bezier(0.25, 0, 0, 1)" // 빠르게 출발해 단단히 멈춤(딸깍)
    const LAST = "cubic-bezier(0.3, 1.45, 0.5, 1)" // 마지막 칸은 살짝 넘쳤다 걸림
    const ticks = (frame: (p: number) => Keyframe): Keyframe[] =>
      Array.from({ length: n + 1 }, (_, k) => ({
        ...frame(k / n),
        offset: at(k),
        easing: k === n - 1 ? LAST : TICK,
      }))
    const easing = "linear"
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
            { color: plain, offset: at(Math.max(n - 1, 0)) },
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
            [{ color: inv }, { color: plain, offset: at(1) }, { color: plain }],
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
    let slides: Animation[] = []
    const update = async () => {
      const completed = await show(src, date)
      if (!completed) return
      // 새 줄을 그린 즉시 출발 자리에 세워 두고(멈춤), 화면 전환이 보이기 시작할 때 함께 출발한다
      slides = slideStrip(prev, dist, to >= from ? 1 : -1)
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
  function handle(event: Event) {
    if (!(event.target instanceof Element)) return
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
    else if (act === "clear-all") clearAll()
    else if (act === "jump")
      one("#sec-" + el.dataset.i)?.scrollIntoView({ behavior: behavior() })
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
      const key = el.dataset.k!,
        o = OPTS[key]
      state.opt[key] =
        o.vals[(o.vals.indexOf(state.opt[key]) + 1) % o.vals.length]
      try {
        localStorage.setItem(STORE, JSON.stringify(state.opt))
      } catch {}
      all(`.tog[data-k="${key}"]`).forEach((t) => {
        const i = o.vals.indexOf(state.opt[key])
        t.style.setProperty("--i", String(i))
        t.querySelectorAll(".l").forEach((l, j) =>
          l.classList.toggle("on", j === i)
        )
        t.setAttribute(
          "aria-label",
          `${o.label}: ${o.names[i]}. 누르면 다음 값`
        )
      })
      applyOpt(true)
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
  root.addEventListener("pointerover", warm, { passive: true })
  root.addEventListener("pointerdown", warm, { passive: true })
  root.addEventListener("click", handle)
  root.addEventListener("input", handle)
  root.addEventListener("change", handle)
  root.addEventListener("keydown", keydown)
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
    root.removeEventListener("pointerover", warm)
    root.removeEventListener("pointerdown", warm)
    root.removeEventListener("click", handle)
    root.removeEventListener("input", handle)
    root.removeEventListener("change", handle)
    root.removeEventListener("keydown", keydown)
    window.removeEventListener("scroll", onScroll)
    window.removeEventListener("resize", resize)
  }
}
