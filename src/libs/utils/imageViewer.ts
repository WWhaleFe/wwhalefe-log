// 이미지 크게 보기 창. 새 탭을 열지 않고 탭 안에서 뒤를 어둡게 하고 띄운다.
// - 어두운 배경이나 X 를 누르면 닫힌다(Esc 도 닫힘)
// - 두 손가락 벌리기·오므리기, 휠, 더블클릭(두 번 탭)으로 확대·축소, 확대한 상태에서는 끌어서 옮겨 본다
// - X 는 그림이 아니라 보이는 화면의 오른쪽 위에 고정한다(페이지를 손가락으로 확대해 둔 상태에서도)
// 이미지 주소나 Mermaid 도식(SVG 요소)을 띄운다.
// Briefing 과 글 상세가 같이 쓴다. 창은 body 에 하나만 만들어 재사용한다.

const MAX = 6
const DOUBLE = 2.5

type Point = { x: number; y: number }

let dlg: HTMLDialogElement | null = null
let stage: HTMLElement
let img: HTMLImageElement
let figure: HTMLElement
// 지금 띄운 것: 그림(img) 또는 도식 상자(figure)
let target: HTMLElement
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
.img-viewer-stage>*{display:block;border-radius:12px;box-shadow:0 16px 48px rgba(0,0,0,.4);transform-origin:0 0;will-change:transform;cursor:zoom-in;-webkit-user-drag:none}
.img-viewer-stage>[hidden]{display:none}
.img-viewer-stage img{max-width:calc(100vw - 2rem);max-height:calc(100dvh - 7rem);background:#fff}
.img-viewer-figure{box-sizing:content-box;padding:16px}
.img-viewer-figure svg{display:block;max-width:none}
.img-viewer-figure foreignObject,.img-viewer-figure foreignObject div,.img-viewer-figure foreignObject span{line-height:normal}
dialog.img-viewer[data-zoomed] .img-viewer-stage>*{cursor:grab}
dialog.img-viewer[data-dragging] .img-viewer-stage>*{cursor:grabbing}
.img-viewer-x{position:absolute;top:max(.75rem,env(safe-area-inset-top));right:max(.75rem,env(safe-area-inset-right));z-index:2;z-index:1;display:grid;place-items:center;width:2.5rem;height:2.5rem;padding:0;border:1px solid rgba(255,255,255,.18);border-radius:9999px;background:rgba(20,20,22,.72);color:#fff;cursor:pointer}
.img-viewer-x:hover{background:rgba(40,40,44,.9)}
.img-viewer-x:focus-visible{outline:2px solid #d4f53c;outline-offset:2px}
.img-viewer-hint{position:absolute;left:50%;bottom:max(1rem,env(safe-area-inset-bottom));transform:translateX(-50%);margin:0;padding:6px 12px;border-radius:9999px;background:rgba(20,20,22,.72);color:rgba(255,255,255,.8);font-size:13px;white-space:nowrap;pointer-events:none}
.img-viewer-hint{transition:opacity .2s}
dialog.img-viewer[data-zoomed] .img-viewer-hint{opacity:0}
@keyframes img-viewer-in{from{opacity:0}}
@media (prefers-reduced-motion:reduce){dialog.img-viewer[open]{animation:none}}
`

function apply() {
  target.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`
  if (scale > 1.001) dlg!.setAttribute("data-zoomed", "")
  else dlg!.removeAttribute("data-zoomed")
}

// 확대한 그림이 화면 밖으로 너무 빠지지 않게 이동 범위를 막는다
function clamp() {
  const w = target.offsetWidth * scale
  const h = target.offsetHeight * scale
  const base = target.offsetLeft
  const top = target.offsetTop
  const vw = stage.offsetWidth
  const vh = stage.offsetHeight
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
  const ox = target.offsetLeft
  const oy = target.offsetTop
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

// 화면 좌표를 창 안 좌표로 바꾼다(페이지를 확대해 둔 상태면 창이 그만큼 줄어 있다)
function local(x: number, y: number): Point {
  const r = stage.getBoundingClientRect()
  const k = stage.offsetWidth / (r.width || 1)
  return { x: (x - r.left) * k, y: (y - r.top) * k }
}

// 창을 지금 보이는 화면(visual viewport)에 맞춘다. 페이지를 손가락으로 확대해 둔 상태면
// 화면 고정 요소가 보이는 화면 밖으로 밀리므로, 창을 보이는 화면 자리·크기로 옮기고 배율을 되돌린다
function fitToScreen() {
  const vv = window.visualViewport
  const s = vv?.scale ?? 1
  const st = dlg!.style
  if (!vv || Math.abs(s - 1) < 0.01) {
    st.cssText = ""
    return
  }
  st.cssText = `inset:auto;left:${vv.offsetLeft}px;top:${vv.offsetTop}px;width:${
    vv.width * s
  }px;max-width:none;height:${
    vv.height * s
  }px;max-height:none;transform:scale(${1 / s});transform-origin:0 0`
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
  dlg.innerHTML = `<button type="button" class="img-viewer-x" aria-label="닫기"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="img-viewer-stage"><img alt="" draggable="false"><div class="img-viewer-figure" role="img" hidden></div></div><p class="img-viewer-hint"></p>`
  document.body.appendChild(dlg)
  img = dlg.querySelector("img")!
  figure = dlg.querySelector<HTMLElement>(".img-viewer-figure")!
  target = img
  stage = dlg.querySelector<HTMLElement>(".img-viewer-stage")!
  const hint = dlg.querySelector<HTMLElement>(".img-viewer-hint")!
  hint.textContent = matchMedia("(pointer: coarse)").matches
    ? "두 손가락으로 확대·축소 · 두 번 탭"
    : "휠·더블클릭으로 확대 · 끌어서 이동"

  dlg
    .querySelector(".img-viewer-x")!
    .addEventListener("click", () => dlg!.close())
  dlg.addEventListener("close", reset)
  img.addEventListener("load", () => {
    clamp()
    apply()
  })

  // iOS Safari 는 두 손가락 동작을 페이지 확대로 가로채므로 창 안에서는 막는다
  const stop = (e: Event) => e.preventDefault()
  dlg.addEventListener("gesturestart", stop)
  dlg.addEventListener("gesturechange", stop)
  stage.addEventListener("touchmove", stop, { passive: false })

  stage.addEventListener("pointerdown", (e) => {
    stage.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, local(e.clientX, e.clientY))
    moved = false
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]
      const m = mid(a, b)
      pinch = {
        dist: dist(a, b),
        scale,
        ix: (m.x - target.offsetLeft - tx) / scale,
        iy: (m.y - target.offsetTop - ty) / scale,
      }
      drag = null
    } else if (pointers.size === 1) {
      drag = { start: local(e.clientX, e.clientY), tx, ty }
    }
  })
  stage.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return
    const p = local(e.clientX, e.clientY)
    pointers.set(e.pointerId, p)
    if (pinch && pointers.size >= 2) {
      const [a, b] = [...pointers.values()]
      moved = true
      // 처음 가운데 아래 있던 그림 점이 지금 두 손가락 가운데에 오도록 배율과 위치를 함께 맞춘다
      const m = mid(a, b)
      scale = Math.min(
        MAX,
        Math.max(1, pinch.scale * (dist(a, b) / pinch.dist))
      )
      tx = m.x - target.offsetLeft - pinch.ix * scale
      ty = m.y - target.offsetTop - pinch.iy * scale
      clamp()
      apply()
      return
    }
    if (drag && scale > 1) {
      const dx = p.x - drag.start.x
      const dy = p.y - drag.start.y
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true
      tx = drag.tx + dx
      ty = drag.ty + dy
      dlg!.setAttribute("data-dragging", "")
      clamp()
      apply()
    } else if (drag) {
      const dx = p.x - drag.start.x
      const dy = p.y - drag.start.y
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
    const onImg = target.contains(e.target as Node)
    const r = target.getBoundingClientRect()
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
      zoomAt(scale > 1.001 ? 1 : DOUBLE, local(e.clientX, e.clientY))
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
      zoomAt(scale * Math.exp(-e.deltaY * k), local(e.clientX, e.clientY))
    },
    { passive: false }
  )
  const refit = () => {
    if (!dlg?.open) return
    fitToScreen()
    clamp()
    apply()
  }
  window.addEventListener("resize", refit)
  window.visualViewport?.addEventListener("resize", refit)
  window.visualViewport?.addEventListener("scroll", refit)
}

function show(next: HTMLElement) {
  target = next
  img.hidden = next !== img
  figure.hidden = next !== figure
  if (next !== img) img.removeAttribute("src")
}

function open() {
  fitToScreen()
  dlg!.showModal()
  clamp()
  apply()
}

export function openImageViewer(src: string, alt = "") {
  if (typeof document === "undefined") return
  if (!dlg) build()
  reset()
  show(img)
  img.alt = alt
  img.src = src
  open()
}

// Mermaid 도식(SVG)을 띄운다. 그림 파일로 바꾸면 글꼴이 바뀌어 글자가 상자 밖으로 밀리므로 SVG 를 그대로 복제한다
export function openSvgViewer(svg: SVGSVGElement, label = "", background = "#fff") {
  if (typeof document === "undefined") return
  if (!dlg) build()
  reset()
  const box = svg.viewBox.baseVal
  const w = box?.width || svg.getBoundingClientRect().width
  const h = box?.height || svg.getBoundingClientRect().height
  const clone = svg.cloneNode(true) as SVGSVGElement
  // Mermaid 의 스타일이 #id 선택자로 걸려 있어 id 는 그대로 둔다
  clone.style.maxWidth = "none"
  figure.replaceChildren(clone)
  figure.style.background = background
  figure.setAttribute("aria-label", label)
  show(figure)
  open()
  // 화면 안에 들어오는 가장 큰 크기(원래 크기의 2배까지)로 그린다
  const pad = 32
  const fit = Math.min(
    (stage.offsetWidth - 32 - pad) / w,
    (stage.offsetHeight - 112 - pad) / h,
    2
  )
  clone.setAttribute("width", String(Math.round(w * fit)))
  clone.setAttribute("height", String(Math.round(h * fit)))
  clamp()
  apply()
}
