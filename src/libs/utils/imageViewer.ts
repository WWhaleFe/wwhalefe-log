// 이미지 크게 보기 창. 새 탭을 열지 않고 탭 안에서 뒤를 어둡게 하고 띄운다.
// - 어두운 배경이나 X 를 누르면 닫힌다(Esc 도 닫힘)
// - 두 손가락 벌리기·휠·더블클릭(두 번 탭)으로 확대, 확대한 상태에서는 끌어서 옮겨 본다
// Briefing 과 글 상세가 같이 쓴다. 창은 body 에 하나만 만들어 재사용한다.

const MAX = 6
const DOUBLE = 2.5

type Point = { x: number; y: number }

let dlg: HTMLDialogElement | null = null
let img: HTMLImageElement
let scale = 1
let tx = 0
let ty = 0
let moved = false
const pointers = new Map<number, Point>()
// 두 손가락을 댄 순간: 그때 배율·간격과, 두 손가락 가운데 아래에 있던 그림 위 점
let pinch: { dist: number; scale: number; ix: number; iy: number } | null = null
let drag: { start: Point; tx: number; ty: number } | null = null
let lastTap = { t: 0, x: 0, y: 0 }

const CSS = `
dialog.img-viewer{position:fixed;inset:0;width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;padding:0;border:0;background:transparent;overflow:hidden;overscroll-behavior:contain}
dialog.img-viewer[open]{display:block;animation:img-viewer-in .2s cubic-bezier(.2,0,0,1)}
dialog.img-viewer::backdrop{background:rgba(0,0,0,.82)}
.img-viewer-stage{position:absolute;inset:0;display:grid;place-items:center;touch-action:none;user-select:none;-webkit-user-select:none}
.img-viewer-stage img{display:block;max-width:calc(100vw - 2rem);max-height:calc(100dvh - 7rem);border-radius:12px;background:#fff;box-shadow:0 16px 48px rgba(0,0,0,.4);transform-origin:0 0;will-change:transform;cursor:zoom-in;-webkit-user-drag:none}
dialog.img-viewer[data-zoomed] .img-viewer-stage img{cursor:grab}
dialog.img-viewer[data-dragging] .img-viewer-stage img{cursor:grabbing}
.img-viewer-x{position:fixed;top:max(1rem,env(safe-area-inset-top));right:1rem;z-index:1;display:grid;place-items:center;width:2.5rem;height:2.5rem;padding:0;border:1px solid rgba(255,255,255,.18);border-radius:9999px;background:rgba(20,20,22,.72);color:#fff;cursor:pointer}
.img-viewer-x:hover{background:rgba(40,40,44,.9)}
.img-viewer-x:focus-visible{outline:2px solid #d4f53c;outline-offset:2px}
.img-viewer-hint{position:fixed;left:50%;bottom:max(1rem,env(safe-area-inset-bottom));transform:translateX(-50%);margin:0;padding:6px 12px;border-radius:9999px;background:rgba(20,20,22,.72);color:rgba(255,255,255,.8);font-size:13px;white-space:nowrap;pointer-events:none}
.img-viewer-hint{transition:opacity .2s}
dialog.img-viewer[data-zoomed] .img-viewer-hint{opacity:0}
@keyframes img-viewer-in{from{opacity:0}}
@media (prefers-reduced-motion:reduce){dialog.img-viewer[open]{animation:none}}
`

function apply() {
  img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`
  if (scale > 1.001) dlg!.setAttribute("data-zoomed", "")
  else dlg!.removeAttribute("data-zoomed")
}

// 확대한 그림이 화면 밖으로 너무 빠지지 않게 이동 범위를 막는다
function clamp() {
  const w = img.offsetWidth * scale
  const h = img.offsetHeight * scale
  const base = img.offsetLeft
  const top = img.offsetTop
  const vw = window.innerWidth
  const vh = window.innerHeight
  const fit = (size: number, view: number, origin: number, t: number) => {
    if (size <= view) return (view - size) / 2 - origin
    return Math.min(-origin, Math.max(view - size - origin, t))
  }
  if (scale <= 1) {
    tx = 0
    ty = 0
  } else {
    tx = fit(w, vw, base, tx)
    ty = fit(h, vh, top, ty)
  }
}

// 화면 위 한 점(p)이 그대로 있도록 배율을 바꾼다
function zoomAt(next: number, p: Point) {
  next = Math.min(MAX, Math.max(1, next))
  const ox = img.offsetLeft
  const oy = img.offsetTop
  const ix = (p.x - ox - tx) / scale
  const iy = (p.y - oy - ty) / scale
  scale = next
  tx = p.x - ox - ix * scale
  ty = p.y - oy - iy * scale
  clamp()
  apply()
}

function reset() {
  scale = 1
  tx = 0
  ty = 0
  pointers.clear()
  pinch = null
  drag = null
  apply()
}

const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

function build() {
  const style = document.createElement("style")
  style.textContent = CSS
  document.head.appendChild(style)

  dlg = document.createElement("dialog")
  dlg.className = "img-viewer"
  dlg.setAttribute("aria-label", "이미지 크게 보기")
  dlg.innerHTML = `<button type="button" class="img-viewer-x" aria-label="닫기"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="img-viewer-stage"><img alt="" draggable="false"></div><p class="img-viewer-hint"></p>`
  document.body.appendChild(dlg)
  img = dlg.querySelector("img")!
  const stage = dlg.querySelector<HTMLElement>(".img-viewer-stage")!
  const hint = dlg.querySelector<HTMLElement>(".img-viewer-hint")!
  hint.textContent = matchMedia("(pointer: coarse)").matches
    ? "두 손가락으로 확대 · 두 번 탭"
    : "휠·더블클릭으로 확대 · 끌어서 이동"

  dlg
    .querySelector(".img-viewer-x")!
    .addEventListener("click", () => dlg!.close())
  dlg.addEventListener("close", reset)
  img.addEventListener("load", () => {
    clamp()
    apply()
  })

  stage.addEventListener("pointerdown", (e) => {
    stage.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    moved = false
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]
      const m = mid(a, b)
      pinch = {
        dist: dist(a, b),
        scale,
        ix: (m.x - img.offsetLeft - tx) / scale,
        iy: (m.y - img.offsetTop - ty) / scale,
      }
      drag = null
    } else if (pointers.size === 1) {
      drag = { start: { x: e.clientX, y: e.clientY }, tx, ty }
    }
  })
  stage.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch && pointers.size >= 2) {
      const [a, b] = [...pointers.values()]
      moved = true
      // 처음 가운데 아래 있던 그림 점이 지금 두 손가락 가운데에 오도록 배율과 위치를 함께 맞춘다
      const m = mid(a, b)
      scale = Math.min(
        MAX,
        Math.max(1, pinch.scale * (dist(a, b) / pinch.dist))
      )
      tx = m.x - img.offsetLeft - pinch.ix * scale
      ty = m.y - img.offsetTop - pinch.iy * scale
      clamp()
      apply()
      return
    }
    if (drag && scale > 1) {
      const dx = e.clientX - drag.start.x
      const dy = e.clientY - drag.start.y
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true
      tx = drag.tx + dx
      ty = drag.ty + dy
      dlg!.setAttribute("data-dragging", "")
      clamp()
      apply()
    } else if (drag) {
      const dx = e.clientX - drag.start.x
      const dy = e.clientY - drag.start.y
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true
    }
  })
  const end = (e: PointerEvent) => {
    if (!pointers.has(e.pointerId)) return
    pointers.delete(e.pointerId)
    dlg!.removeAttribute("data-dragging")
    if (pointers.size < 2) pinch = null
    if (pointers.size === 1) {
      const [p] = [...pointers.values()]
      drag = { start: p, tx, ty }
      return
    }
    drag = null
    if (e.type === "pointercancel" || moved) return
    // 움직이지 않고 뗀 한 번의 누름: 그림 밖이면 닫고, 그림 위 두 번 누름이면 확대/원래대로
    const onImg =
      e.target === img || (e.target as Element).closest?.("img") === img
    const r = img.getBoundingClientRect()
    const inside =
      e.clientX >= r.left &&
      e.clientX <= r.right &&
      e.clientY >= r.top &&
      e.clientY <= r.bottom
    if (!onImg && !inside) {
      dlg!.close()
      return
    }
    const now = Date.now()
    const near = Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30
    if (now - lastTap.t < 320 && near) {
      zoomAt(scale > 1.001 ? 1 : DOUBLE, { x: e.clientX, y: e.clientY })
      lastTap = { t: 0, x: 0, y: 0 }
    } else {
      lastTap = { t: now, x: e.clientX, y: e.clientY }
    }
  }
  stage.addEventListener("pointerup", end)
  stage.addEventListener("pointercancel", end)
  stage.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault()
      // 트랙패드 두 손가락 벌리기는 ctrl+wheel 로 들어온다
      const k = e.ctrlKey ? 0.01 : 0.0022
      zoomAt(scale * Math.exp(-e.deltaY * k), { x: e.clientX, y: e.clientY })
    },
    { passive: false }
  )
  window.addEventListener("resize", () => {
    if (!dlg?.open) return
    clamp()
    apply()
  })
}

export function openImageViewer(src: string, alt = "") {
  if (typeof document === "undefined") return
  if (!dlg) build()
  reset()
  img.alt = alt
  img.src = src
  dlg!.showModal()
}
