import { Global as _Global, css, useTheme } from "@emotion/react"

import { ThemeProvider as _ThemeProvider } from "@emotion/react"
import { pretendard } from "src/assets"

// 튀지 않고 부드럽게 멈추는 곡선 하나만 쓴다
const SPRING_EASING = "cubic-bezier(0.2, 0, 0, 1)"

export const Global = () => {
  const theme = useTheme()

  return (
    <_Global
      styles={css`
        html.bf-titles .bf .item:not(.open) :is(.body, .fields, .notes, .orig) {
          display: none;
        }
        html.bf-titles .bf .item:not(.open) {
          padding: 0.75em 1.25em;
          margin-top: 0.5rem;
        }
        html.bf-no-kw .bf .sections :is(em.kw, em.hot) {
          font-weight: inherit;
          color: inherit;
          background: none;
          border: 0;
        }
        html.bf-no-kw .bf .legend .off {
          display: inline;
        }
        html.bf-no-kw .bf .legend > span:not(.off) {
          opacity: 0.55;
        }
        /* 날짜·출처 전환: 판들은 그대로 두고 화면 한 장으로 0.2초 동안 새 내용만 겹쳐 떠오르게 한다.
           (기본 겹침 plus-lighter 는 같은 자리의 밝은 색을 더해 번쩍이므로 normal 로 덮는다.
            본문을 따로 이름 붙이면 길이가 다른 본문 스냅숏이 늘어나 보여 화면 한 장만 쓴다) */
        html.briefingtx .bf :is(.srcbar, .hero, .layout) {
          view-transition-name: none;
        }
        html.briefingtx::view-transition-old(root) {
          animation: none;
          mix-blend-mode: normal;
        }
        html.briefingtx::view-transition-new(root) {
          animation: 0.2s cubic-bezier(0.2, 0, 0, 1) both bf-vt-fade;
          mix-blend-mode: normal;
        }
        /* 날짜 줄: 화면 전환 동안 옛 줄 사진은 감추고 새 줄을 실제 화면 그대로 보여 준다.
           미끄러짐은 controller 가 실제 단추에 직접 준다(줄이 한 덩어리로 움직이게) */
        html.briefingtx .bf .srcs {
          view-transition-name: bf-tabs;
        }
        html.briefingtx::view-transition-group(bf-tabs),
        html.briefingtx::view-transition-new(bf-tabs) {
          animation: none;
        }
        html.briefingtx::view-transition-old(bf-tabs) {
          display: none;
        }
        html.briefingtx .bf .dates {
          view-transition-name: bf-dates;
        }
        html.briefingtx::view-transition-group(bf-dates),
        html.briefingtx::view-transition-new(bf-dates) {
          animation: none;
        }
        html.briefingtx::view-transition-old(bf-dates) {
          animation: none;
          opacity: 0;
        }
        html.briefingtx .bf .datenav > .dnav.prev {
          view-transition-name: bf-date-prev;
        }
        html.briefingtx .bf .datenav > .dnav.next {
          view-transition-name: bf-date-next;
        }
        html.briefingtx .bf .datenav > .dnav.wprev {
          view-transition-name: bf-date-wprev;
        }
        html.briefingtx .bf .datenav > .dnav.wnext {
          view-transition-name: bf-date-wnext;
        }
        html.briefingtx::view-transition-group(bf-date-wprev),
        html.briefingtx::view-transition-group(bf-date-wnext),
        html.briefingtx::view-transition-group(bf-date-prev),
        html.briefingtx::view-transition-group(bf-date-next) {
          animation-duration: 0.34s;
          animation-timing-function: cubic-bezier(0.2, 0, 0, 1);
        }
        @keyframes bf-vt-fade {
          from {
            opacity: 0;
          }
        }
        html.modetx [data-main-col],
        html.modetx .bf .mid {
          view-transition-name: main-col;
        }
        html.modetx .bf .lt {
          view-transition-name: sidebar-left;
        }
        html.modetx .bf .rt {
          view-transition-name: sidebar-right;
        }
        html.modetx .bf :is(.srcbar, .hero, .layout) {
          view-transition-name: none;
        }
        html.modetx [style*="view-transition"],
        html.modetx [data-post-box],
        html.modetx [data-post-part],
        html.modetx [data-text-list],
        html.modetx article[data-post-id],
        html.modetx [data-post-id] *,
        html.modetx [data-post-box] *,
        html.modetx [data-text-list] *,
        html.modetx .rt * {
          view-transition-name: none !important;
        }
        html.modetx::view-transition-old(site-header) {
          display: none;
        }
        html.modetx::view-transition-new(site-header) {
          animation: none;
        }
        html.modetx::view-transition-group(sidebar-left),
        html.modetx::view-transition-group(sidebar-right),
        html.modetx::view-transition-group(main-col) {
          animation-duration: 0.5s;
          animation-timing-function: ${SPRING_EASING};
        }
        html.modetx::view-transition-old(sidebar-left),
        html.modetx::view-transition-old(sidebar-right),
        html.modetx::view-transition-old(main-col) {
          animation: 0.25s ${SPRING_EASING} both bf-tx-fade-out;
          height: 100%;
          object-fit: none;
          object-position: top;
        }
        html.modetx::view-transition-new(sidebar-left),
        html.modetx::view-transition-new(sidebar-right),
        html.modetx::view-transition-new(main-col) {
          animation: 0.4s ${SPRING_EASING} 0.1s both bf-tx-fade-in;
          height: 100%;
          object-fit: none;
          object-position: top;
        }
        html.modetx::view-transition-old(root) {
          animation: 0.2s ${SPRING_EASING} both bf-tx-fade-out;
        }
        html.modetx::view-transition-new(root) {
          animation: 0.36s ${SPRING_EASING} 0.12s both bf-tx-fade-in;
        }
        @keyframes bf-tx-fade-out {
          to {
            opacity: 0;
          }
        }
        @keyframes bf-tx-fade-in {
          from {
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          ::view-transition-group(*),
          ::view-transition-old(*),
          ::view-transition-new(*) {
            animation: none !important;
          }
        }

        body {
          margin: 0;
          padding: 0;
          color: ${theme.colors.gray12};
          background-color: ${theme.surfaces.pageColor};
          font-family: ${pretendard.style.fontFamily};
          font-weight: ${pretendard.style.fontWeight};
          font-style: ${pretendard.style.fontStyle};
          -webkit-user-select: none;
          user-select: none;
          -webkit-font-smoothing: antialiased;
        }

        body::before {
          content: "";
          position: fixed;
          inset: 0;
          z-index: -1;
          background: ${theme.surfaces.pageGlow};
          pointer-events: none;
        }

        ::selection {
          background: ${theme.surfaces.accent};
          color: ${theme.surfaces.accentText};
        }

        * {
          color-scheme: ${theme.scheme};
          box-sizing: border-box;
        }

        h1,
        h2,
        h3,
        h4,
        h5,
        h6 {
          margin: 0;
          font-weight: inherit;
          font-style: inherit;
        }

        a {
          all: unset;
          cursor: pointer;
        }

        ul {
          padding: 0;
        }

        // init button
        button {
          all: unset;
          cursor: pointer;
        }

        // init input
        input {
          all: unset;
          box-sizing: border-box;
        }

        // init textarea
        textarea {
          border: none;
          background-color: transparent;
          font-family: inherit;
          padding: 0;
          outline: none;
          resize: none;
          color: inherit;
        }

        input,
        textarea {
          -webkit-user-select: text;
          user-select: text;
        }

        .notion-code-copy {
          display: none !important;
        }

        ::view-transition-group(*) {
          animation-duration: 0.4s;
          animation-timing-function: ${SPRING_EASING};
        }

        ::view-transition-old(*),
        ::view-transition-new(*) {
          animation-duration: 0.3s;
        }

        ::view-transition-old(root),
        ::view-transition-new(root) {
          animation-duration: 0.2s;
        }

        ::view-transition-group(post-box),
        ::view-transition-group(post-thumb),
        ::view-transition-group(profile-box),
        ::view-transition-group(text-list-panel),
        ::view-transition-group(.post-card),
        ::view-transition-group(.post-card-thumb) {
          overflow: clip;
          border-radius: 1.5rem;
        }

        ::view-transition-old(.post-card-thumb),
        ::view-transition-new(.post-card-thumb),
        ::view-transition-old(post-thumb),
        ::view-transition-new(post-thumb) {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        @keyframes view-pop-in {
          from {
            opacity: 0;
            transform: translateY(0.5rem) scale(0.98);
          }
        }

        @keyframes view-pop-out {
          to {
            opacity: 0;
            transform: translateY(0.5rem) scale(0.98);
          }
        }

        @keyframes view-slide-in {
          from {
            opacity: 0;
            transform: translateX(-0.5rem);
          }
        }

        @keyframes view-slide-out {
          to {
            opacity: 0;
            transform: translateX(-0.5rem);
          }
        }

        ::view-transition-new(post-box):only-child,
        ::view-transition-new(.post-card):only-child,
        ::view-transition-new(.side-section):only-child {
          animation: view-pop-in 0.4s ${SPRING_EASING} both;
        }

        ::view-transition-old(post-box):only-child,
        ::view-transition-old(.post-card):only-child,
        ::view-transition-old(.side-section):only-child {
          animation: view-pop-out 0.25s ease-in both;
        }

        ::view-transition-new(.text-post):only-child {
          animation: view-slide-in 0.35s ease-out both;
        }

        ::view-transition-old(.text-post):only-child {
          animation: view-slide-out 0.2s ease-in both;
        }

        hr {
          width: 100%;
          border: none;
          margin: 0;
          border-top: 1px solid ${theme.surfaces.hairline};
        }
      `}
    />
  )
}
