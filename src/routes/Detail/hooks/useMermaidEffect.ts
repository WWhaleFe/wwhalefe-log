import { useQuery, useQueryClient } from "@tanstack/react-query"
import mermaid from "mermaid"
import { useEffect } from "react"
import { queryKey } from "src/constants/queryKey"
import { openSvgViewer } from "src/libs/utils/imageViewer"
import useScheme from "src/hooks/useScheme"

/**
 *  Wait for mermaid to be defined in the dom
 *  Additionally, verify that the HTML CollectionOf has an array value.
 */
const waitForMermaid = (interval = 100, timeout = 5000) => {
  return new Promise<HTMLCollectionOf<Element>>((resolve, reject) => {
    const startTime = Date.now()
    const elements: HTMLCollectionOf<Element> =
      document.getElementsByClassName("language-mermaid")

    const checkMerMaidCode = () => {
      if (mermaid.render !== undefined && elements.length > 0) {
        resolve(elements)
      } else if (Date.now() - startTime >= timeout) {
        reject(new Error(`mermaid is not defined within the timeout period.`))
      } else {
        setTimeout(checkMerMaidCode, interval)
      }
    }
    checkMerMaidCode()
  })
}
/**
 *  그린 도식 아래에 Mermaid 원문을 펼쳐 볼 수 있게 한다. 기본은 닫혀 있고,
 *  도식 오른쪽 위의 "코드 보기" 단추로 열고 닫는다. 열림 상태는 다시 그려도 유지한다.
 */
const renderFigure = (
  pre: HTMLElement,
  svg: string,
  source: string,
  index: number
) => {
  pre.dataset.mermaidSource = source
  pre.classList.add("mermaid-figure")
  pre.innerHTML = ""

  const codeId = `mermaid-code-${index}`
  const toggle = document.createElement("button")
  toggle.type = "button"
  toggle.className = "mermaid-code-toggle"
  toggle.setAttribute("aria-controls", codeId)

  const canvas = document.createElement("div")
  canvas.className = "mermaid-canvas"
  canvas.innerHTML = svg
  // 도식을 누르면 이미지처럼 탭 안 창에서 크게 본다(확대·이동 가능)
  canvas.title = "눌러서 크게 보기"
  canvas.addEventListener("click", (event) => {
    const el = canvas.querySelector("svg")
    if (!el || event.button !== 0) return
    openSvgViewer(
      el,
      "Mermaid 도식",
      getComputedStyle(pre).backgroundColor || "#fff"
    )
  })

  const panel = document.createElement("div")
  panel.id = codeId
  panel.className = "mermaid-code"
  const copy = document.createElement("button")
  copy.type = "button"
  copy.className = "mermaid-code-copy"
  copy.textContent = "복사"
  copy.addEventListener("click", () => {
    navigator.clipboard
      ?.writeText(source)
      .then(() => {
        copy.textContent = "복사됨"
        setTimeout(() => (copy.textContent = "복사"), 1500)
      })
      .catch(() => {})
  })
  const head = document.createElement("div")
  head.className = "mermaid-code-head"
  const label = document.createElement("span")
  label.textContent = "Mermaid"
  head.append(label, copy)
  const code = document.createElement("code")
  code.textContent = source
  panel.append(head, code)

  const sync = (open: boolean) => {
    pre.dataset.mermaidCodeOpen = String(open)
    toggle.setAttribute("aria-expanded", String(open))
    toggle.textContent = open ? "코드 닫기" : "코드 보기"
    panel.hidden = !open
  }
  toggle.addEventListener("click", () =>
    sync(pre.dataset.mermaidCodeOpen !== "true")
  )
  sync(pre.dataset.mermaidCodeOpen === "true")

  pre.append(toggle, canvas, panel)
}

const useMermaidEffect = () => {
  const { data, isFetched } = useQuery({
    queryKey: queryKey.scheme(),
    enabled: false,
  })

  useEffect(() => {
    if (!isFetched) return
    mermaid.initialize({
      startOnLoad: true,
      theme: (data as "dark" | "light") === "dark" ? "dark" : "default",
    })

    if (!document) return

    waitForMermaid()
      .then(async (elements) => {
        const promises = Array.from(elements)
          .filter((elements) => elements.tagName === "PRE")
          .map(async (element, i) => {
            const pre = element as HTMLElement
            // 처음 그릴 때의 Mermaid 원문을 요소에 남겨 두고, 테마가 바뀌어 다시 그릴 때도 그 원문을 쓴다
            const rerender = pre.dataset.mermaidSource !== undefined
            const source = pre.dataset.mermaidSource ?? pre.textContent ?? ""
            const id = "mermaid" + i
            let svg: string
            try {
              svg = (await mermaid.render(id, source)).svg
            } catch (error) {
              // Mermaid 10 은 문법 오류 때 "Syntax error" 폭탄 그림을 담은 임시 요소(#d<id>)를
              // body 맨 아래에 남긴다. 지우고 이 도식만 원문 코드 블록으로 둔다.
              ;["d" + id, "i" + id, id].forEach((leftover) =>
                document.getElementById(leftover)?.remove()
              )
              console.warn(error)
              return
            }
            if (rerender)
              pre.animate(
                [
                  { easing: "ease-in", opacity: 0 },
                  { easing: "ease-out", opacity: 1 },
                ],
                { duration: 300, fill: "both" }
              )
            renderFigure(pre, svg, source, i)
          })
        await Promise.all(promises)
      })
      .catch((error) => {
        console.warn(error)
      })
  }, [data, isFetched])

  return
}

export default useMermaidEffect
