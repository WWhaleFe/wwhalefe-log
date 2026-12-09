import Head from "next/head"
import Router from "next/router"
import { useEffect, useRef } from "react"
import useScheme from "src/hooks/useScheme"
import { BriefingProps } from "src/libs/briefing/types"
import { mountBriefing } from "./controller"
import { barHTML, pageHTML, fabHTML, sheetHTML, initialState } from "./render"
import { preferenceScript } from "./preferences"
import { StyledRoot } from "./styles"

type Props = BriefingProps & { today: string }
export default function Briefing({ index, doc, today }: Props) {
  const [scheme] = useScheme()
  const root = useRef<HTMLDivElement>(null)
  const state = initialState(doc, today)
  useEffect(() => {
    if (root.current)
      return mountBriefing(root.current, {
        index,
        doc,
        navigate: (url) => Router.push(url, undefined, { scroll: false }),
      })
  }, [index, doc])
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
      </StyledRoot>
    </>
  )
}
