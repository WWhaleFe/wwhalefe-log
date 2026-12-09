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
        html.bf-titles .bf .item :is(.body, .fields, .notes, .orig) {
          display: none;
        }
        html.bf-titles .bf .item {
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
        /* 날짜 줄: 날짜 단추마다 이름(--vt)을 붙여 줄이 밀리면 제자리로 미끄러지고,
           고른 날짜 알약은 따로 떼어 옛 자리에서 새 자리로 미끄러진다(글자는 그 안에서 겹쳐 바뀜) */
        html.briefingtx .bf .dates > button {
          view-transition-name: var(--vt);
        }
        html.briefingtx .bf .dates > button.on {
          view-transition-name: bf-date-on;
        }
        html.briefingtx .bf .datenav > .dnav.prev {
          view-transition-name: bf-date-prev;
        }
        html.briefingtx .bf .datenav > .dnav.next {
          view-transition-name: bf-date-next;
        }
        html.briefingtx::view-transition-group(*) {
          animation-duration: 0.34s;
          animation-timing-function: cubic-bezier(0.2, 0, 0, 1);
        }
        html.briefingtx::view-transition-old(*):not(:only-child),
        html.briefingtx::view-transition-new(*):not(:only-child) {
          height: 100%;
        }
        /* 가까운 날: 같은 미끄러짐을 조금 느리고 부드럽게 */
        html.briefingtx.bf-near::view-transition-group(*) {
          animation-duration: var(--bf-dur);
          animation-timing-function: cubic-bezier(0.45, 0, 0.25, 1);
        }
        html.briefingtx.bf-near::view-transition-group(root) {
          animation-duration: 0.2s;
        }
        /* 먼 날: 날짜 줄을 한 장으로 떼어 옛 줄은 짧게 밀려 나가고,
           새 줄은 거리만큼 떨어진 곳에서 흐릿하게 빠르게 들어와 천천히 멈춘다(앞쪽 속도가 큰 곡선) */
        html.briefingtx.bf-far .bf .dates > button,
        html.briefingtx.bf-far .bf .dates > button.on {
          view-transition-name: none;
        }
        html.briefingtx.bf-far .bf .dates {
          view-transition-name: bf-dates;
        }
        html.briefingtx.bf-far::view-transition-group(bf-dates) {
          animation-duration: var(--bf-dur);
          clip-path: inset(0 round 9999px);
        }
        html.briefingtx.bf-far::view-transition-old(bf-dates) {
          animation: calc(var(--bf-dur) * 0.55) cubic-bezier(0.4, 0, 1, 1) both
            bf-reel-out;
        }
        html.briefingtx.bf-far::view-transition-new(bf-dates) {
          animation: var(--bf-dur) cubic-bezier(0.16, 1, 0.3, 1) both bf-reel-in;
        }
        @keyframes bf-reel-out {
          to {
            transform: translateX(
              calc(var(--bf-dir) * var(--bf-shift) * -0.6)
            );
            filter: blur(2px);
            opacity: 0;
          }
        }
        @keyframes bf-reel-in {
          from {
            transform: translateX(calc(var(--bf-dir) * var(--bf-shift)));
            filter: blur(3px);
            opacity: 0.25;
          }
          45% {
            filter: blur(0);
            opacity: 1;
          }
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
