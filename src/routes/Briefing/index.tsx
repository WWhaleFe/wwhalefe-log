import Head from "next/head"
import Router from "next/router"
import { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { CONFIG } from "site.config"
import useScheme from "src/hooks/useScheme"
import { briefingURL } from "src/libs/briefing/dates"
import { BriefingDoc, BriefingPageProps } from "src/libs/briefing/types"
import { mountBriefing } from "./controller"
import {
  barHTML,
  pageHTML,
  fabHTML,
  sheetHTML,
  rangeDlgHTML,
  initialState,
} from "./render"
import { preferenceScript } from "./preferences"
import { StyledRoot } from "./styles"

// 날짜를 바꿀 때는 서버를 거치지 않고 데이터 저장소(CDN)에서 바로 읽는다.
// 한 번 읽은 날짜는 이 탭이 열려 있는 동안 다시 받지 않는다.
const docs = new Map<string, Promise<BriefingDoc | null>>()
const fetchDoc = (base: string, key: string, date: string) => {
  const id = `${key}/${date}`
  let p = docs.get(id)
  if (!p) {
    p = fetch(`${base}/${id}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<BriefingDoc>) : null))
      .then((d) => (d && d.key === key && d.date === date ? d : null))
      .catch(() => null)
    p.then((d) => d || docs.delete(id))
    docs.set(id, p)
  }
  return p
}

export default function Briefing({
  index,
  doc: first,
  today,
  dataURL,
}: BriefingPageProps) {
  const [scheme] = useScheme()
  const root = useRef<HTMLDivElement>(null)
  const [doc, setDoc] = useState(first)
  const state = initialState(doc, today)

  useEffect(() => {
    const title = index.sources.find((s) => s.key === doc.key)?.title
    if (title) document.title = `${title} ${doc.date} - ${CONFIG.blog.title}`
  }, [index, doc])

  useEffect(() => {
    if (!root.current) return
    return mountBriefing(root.current, {
      index,
      doc,
      // 데이터를 먼저 받아 둔다. 전환은 데이터가 준비된 뒤에 시작해 화면이 멈춰 있지 않게 한다
      preload: async (src, date) =>
        dataURL ? !!(await fetchDoc(dataURL, src, date)) : true,
      // 기간 찾기: 여러 날짜의 데이터를 받아 본다(받은 것은 날짜 이동에도 그대로 쓰임)
      load: (src, date) =>
        dataURL ? fetchDoc(dataURL, src, date) : Promise.resolve(null),
      // 화면 내용만 바꾸고 주소는 얕은 이동으로 맞춘다(서버 왕복 없음)
      show: async (src, date) => {
        const url = briefingURL(src, date)
        const next = dataURL ? await fetchDoc(dataURL, src, date) : null
        if (!next) return Router.push(url, undefined, { scroll: false })
        flushSync(() => setDoc(next))
        void Router.push(url, undefined, { shallow: true, scroll: false })
        return true
      },
    })
  }, [index, doc, dataURL])

  return (
    <>
      <Head>
        <script
          id="briefing-view"
          dangerouslySetInnerHTML={{ __html: preferenceScript }}
        />
      </Head>
      <StyledRoot ref={root} className="bf" data-theme={scheme}>
        <div
          className="srcbar barsurf"
          id="srcbar"
          dangerouslySetInnerHTML={{ __html: barHTML(index, state) }}
        />
        <div
          id="page"
          dangerouslySetInnerHTML={{ __html: pageHTML(index, doc, state) }}
        />
        <p className="foot mono">
          RoutineSet 자동 수집 · 키워드 강조는 수집 단계 규칙 · AI 를 거치지
          않음 · 원문은 각 링크
        </p>
        <div className="veil" id="veil" aria-hidden="true" />
        <div
          className="fab barsurf"
          id="fab"
          dangerouslySetInnerHTML={{ __html: fabHTML() }}
        />
        <div
          className="sheet"
          id="sheet"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: sheetHTML() }}
        />
        <dialog
          className="dlg clay"
          id="rangeDlg"
          aria-label="기간으로 찾기"
          dangerouslySetInnerHTML={{ __html: rangeDlgHTML() }}
        />
      </StyledRoot>
    </>
  )
}
