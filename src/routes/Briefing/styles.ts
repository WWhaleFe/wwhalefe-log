import styled from "@emotion/styled"
import { HEADER_VEIL_HEIGHT } from "src/layouts/RootLayout/Header"

export const StyledRoot = styled.div`
  & {
    --ease: cubic-bezier(0.2, 0, 0, 1);
    --mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas,
      "Liberation Mono", monospace;
    --accent: #d4f53c;
    --accent-text: #171a08;
    --stack: 8.5rem;
    --hmin: 3.5rem;
    --fs: var(--bf-fs, 17px);
    --lh: var(--bf-lh, 1.8);
    --mw: var(--bf-mw, 44em);

    --r-xl: 24px;
    --gap-in: 12px;
    --r-in: calc(var(--r-xl) - var(--gap-in));
    --r-xs: 4px;
    --pill: 999px;
  }
  &[data-theme="light"] {
    --today: #6f9400;
    --page: #e6e8eb;
    --glow: radial-gradient(
      90rem 48rem at 50% -12rem,
      rgba(255, 255, 255, 0.75),
      transparent 70%
    );
    --t12: #17181a;
    --t11: #4f545b;
    --t10: #7a7f87;
    --clay-bg: #f3f4f6;
    --clay-bd: rgba(17, 19, 22, 0.06);
    --clay-sh: inset 0 1px 0 rgba(255, 255, 255, 0.95),
      0 1px 2px rgba(17, 19, 22, 0.04), 0 18px 40px -18px rgba(17, 19, 22, 0.18);
    --soft-bg: #fbfbfc;
    --soft-bd: rgba(17, 19, 22, 0.07);
    --soft-sh: inset 0 1px 0 #fff, 0 1px 2px rgba(17, 19, 22, 0.06);
    --bar-bg: rgba(243, 244, 246, 0.92);
    --bar-sh: inset 0 1px 0 rgba(255, 255, 255, 0.9),
      0 10px 28px -16px rgba(17, 19, 22, 0.2);
    --well-bg: #e9ebee;
    --well-bd: rgba(17, 19, 22, 0.05);
    --well-sh: inset 0 1px 2px rgba(17, 19, 22, 0.06);
    --hatch-bg: #eceef1;
    --hatch-line: rgba(17, 19, 22, 0.055);
    --dashed: 1px dashed rgba(17, 19, 22, 0.24);
    --hair: rgba(17, 19, 22, 0.08);
    --hover: rgba(17, 19, 22, 0.045);
    --pill-bg: #17181a;
    --pill-fg: #f4f5f6;
    --pill-sh: inset 0 1px 0 rgba(255, 255, 255, 0.14),
      0 4px 10px -4px rgba(17, 19, 22, 0.45);
    --link: #4a6400;
    --focus: rgba(122, 160, 0, 0.6);
    --scrim: rgba(17, 19, 22, 0.32);
    --kw-bg: rgba(17, 19, 22, 0.1);
    --hl: rgba(212, 245, 60, 0.7);
    --red: #d6383e;
    --red-bg: rgba(214, 56, 62, 0.09);
    --amber: #b87400;
    --green: #2f8a4e;
  }
  &[data-theme="dark"] {
    --today: #d4f53c;
    --page: #0e0f11;
    --glow: radial-gradient(
      90rem 48rem at 50% -12rem,
      rgba(255, 255, 255, 0.045),
      transparent 70%
    );
    --t12: #eceef0;
    --t11: #b0b5bc;
    --t10: #80858d;
    --clay-bg: #18191c;
    --clay-bd: rgba(255, 255, 255, 0.06);
    --clay-sh: inset 0 1px 0 rgba(255, 255, 255, 0.04),
      0 18px 40px -20px rgba(0, 0, 0, 0.7);
    --soft-bg: #232428;
    --soft-bd: rgba(255, 255, 255, 0.07);
    --soft-sh: inset 0 1px 0 rgba(255, 255, 255, 0.05);
    --bar-bg: rgba(24, 25, 28, 0.92);
    --bar-sh: inset 0 1px 0 rgba(255, 255, 255, 0.04),
      0 10px 28px -16px rgba(0, 0, 0, 0.7);
    --well-bg: #111214;
    --well-bd: rgba(255, 255, 255, 0.05);
    --well-sh: inset 0 1px 2px rgba(0, 0, 0, 0.5);
    --hatch-bg: #141517;
    --hatch-line: rgba(255, 255, 255, 0.05);
    --dashed: 1px dashed rgba(255, 255, 255, 0.22);
    --hair: rgba(255, 255, 255, 0.08);
    --hover: rgba(255, 255, 255, 0.05);
    --pill-bg: #eceef0;
    --pill-fg: #111214;
    --pill-sh: inset 0 1px 0 #fff, 0 4px 10px -4px rgba(0, 0, 0, 0.6);
    --link: #d4f53c;
    --focus: rgba(212, 245, 60, 0.55);
    --scrim: rgba(0, 0, 0, 0.55);
    --kw-bg: rgba(255, 255, 255, 0.15);
    --hl: rgba(212, 245, 60, 0.26);
    --red: #ff6369;
    --red-bg: rgba(255, 99, 105, 0.12);
    --amber: #f1a10d;
    --green: #4cc38a;
  }
  button,
  select {
    font: inherit;
    color: inherit;
  }
  button {
    cursor: pointer;
  }
  button:focus-visible,
  a:focus-visible,
  input:focus-visible,
  summary:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--focus);
    outline-offset: 2px;
  }
  a {
    color: inherit;
  }
  .mono {
    font-family: var(--mono);
    font-size: 12px;
  }
  .clay {
    background: var(--clay-bg);
    border: 1px solid var(--clay-bd);
    box-shadow: var(--clay-sh);
  }
  .well {
    background: var(--well-bg);
    border: 1px solid var(--well-bd);
    box-shadow: var(--well-sh);
  }
  .barsurf {
    background: var(--bar-bg);
    border: 1px solid var(--clay-bd);
    box-shadow: var(--bar-sh);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  }

  .seg {
    display: inline-flex;
    padding: 3px;
    border-radius: var(--pill);
    gap: 2px;
  }
  .seg > button {
    border: 1px solid transparent;
    background: none;
    border-radius: var(--pill);
    padding: 0.1875rem 0.75rem;
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.25rem;
    color: var(--t11);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    white-space: nowrap;
    transition: background-color 0.15s var(--ease), color 0.15s var(--ease);
  }
  .seg > button:hover {
    color: var(--t12);
  }
  .seg > button.on {
    background: var(--pill-bg);
    color: var(--pill-fg);
    box-shadow: var(--pill-sh);
  }
  .seg .ico {
    display: none;
    width: 15px;
    height: 15px;
  }

  .srcbar {
    position: sticky;
    top: ${HEADER_VEIL_HEIGHT}px;
    z-index: 29;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
    padding: 0.3125rem;
    border-radius: var(--r-xl);
    view-transition-name: src-bar;
  }
  .srcs {
    position: relative;
    padding: 4px;
  }
  .srcbar > .seg {
    border-radius: calc(var(--r-xl) - 5px);
  }
  .srcs > button {
    padding: 0.375rem 1.125rem;
    font-size: 0.9375rem;
    font-weight: 600;
  }
  .srcs .c {
    font-family: var(--mono);
    font-size: 12px;
    font-weight: 400;
    opacity: 0.7;
  }
  .srcs > button.none:not(.on) {
    opacity: 0.55;
  }
  .srcs > button.on .c {
    opacity: 1;
    background: var(--accent);
    color: var(--accent-text);
    border-radius: var(--pill);
    padding: 0 0.375rem;
  }
  .srcs.tabs-sliding > button.on {
    background: transparent;
    box-shadow: none;
    color: var(--t11);
  }
  .srcs.tabs-sliding > button.on .c {
    background: none;
    color: inherit;
    opacity: 0.7;
  }
  .srcs .tabs-ind {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: var(--pill-bg);
    color: var(--pill-fg);
    box-shadow: var(--pill-sh);
  }
  .srcs .tabs-ind > span {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    white-space: nowrap;
  }
  .srcs .tabs-ind .c {
    opacity: 1;
    background: var(--accent);
    color: var(--accent-text);
    border-radius: var(--pill);
    padding: 0 0.375rem;
  }
  .datenav {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    max-width: 100%;
  }
  .datenav .dates {
    align-items: center;
    min-width: 0;
  }

  .dnav {
    flex: none;
    width: 2.125rem;
    height: 2.125rem;
    display: grid;
    place-items: center;
    padding: 0;
    border-radius: var(--pill);
    background: var(--soft-bg);
    border: 1px solid var(--soft-bd);
    box-shadow: var(--soft-sh);
    color: var(--t12);
    cursor: pointer;
    transition: opacity 0.2s var(--ease), transform 0.2s var(--ease);
  }
  .dnav svg {
    width: 16px;
    height: 16px;
  }
  .dnav:hover:not(:disabled) {
    transform: translateX(var(--nudge, 0));
  }
  .dnav.prev,
  .dnav.wprev {
    --nudge: -2px;
  }
  .dnav.next,
  .dnav.wnext {
    --nudge: 2px;
  }
  /* 좁은 폰(360px 미만)에서는 날짜 칸이 너무 좁아지므로 1주 단추를 뺀다 */
  @media (max-width: 359px) {
    .dnav.wprev,
    .dnav.wnext {
      display: none;
    }
  }
  .dnav:disabled {
    opacity: 0.35;
    cursor: default;
    box-shadow: none;
  }

  .dates > button.today {
    position: relative;
  }
  .dates > button.today::before {
    content: "";
    position: absolute;
    top: 3px;
    right: 5px;
    width: 6px;
    height: 6px;
    border-radius: var(--pill);
    background: var(--today);
  }
  .dates > button.today .wd {
    opacity: 1;
    color: var(--today);
    font-weight: 600;
  }
  .dates > button.today.on .wd {
    color: inherit;
  }
  .dates > button.today.on::before {
    background: var(--accent);
  }

  .todaybtn {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 0.3125rem;
    height: 2.125rem;
    padding: 0 0.875rem 0 0.75rem;
    border-radius: var(--pill);
    border: 1px solid transparent;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    background: var(--accent);
    color: var(--accent-text);
    box-shadow: 0 4px 12px -6px rgba(110, 140, 0, 0.55);
    transition: opacity 0.25s var(--ease), background-color 0.25s var(--ease),
      color 0.25s var(--ease), box-shadow 0.25s var(--ease);
  }
  .todaybtn svg {
    width: 14px;
    height: 14px;
  }
  .todaybtn:disabled {
    background: var(--soft-bg);
    color: var(--t10);
    border-color: var(--soft-bd);
    box-shadow: none;
    cursor: default;
  }
  .cal button.today:not(.on) {
    box-shadow: inset 0 0 0 1.5px var(--today);
    color: var(--t12);
  }
  .dates {
    align-items: center;
    max-width: 100%;
  }
  /* 날짜 줄은 회전 띠처럼 움직이므로 줄 밖으로 나간 단추는 잘라 내고, 움직이는 알약(.ind)은 글자 밑에 깐다 */
  .datenav .dates {
    position: relative;
    overflow: clip;
  }
  .dates > .ind {
    position: absolute;
    z-index: 0;
    border-radius: var(--pill);
    background: var(--pill-bg);
    box-shadow: var(--pill-sh);
    pointer-events: none;
  }
  .dates > button {
    position: relative;
    z-index: 1;
    padding: 0.25rem 0.625rem;
    font-family: var(--mono);
    font-size: 12px;
  }
  .dates .wd {
    font-family: inherit;
    font-size: 12px;
    opacity: 0.7;
  }
  /* 고른 날짜는 먹색 알약에 굵은 글자로 한 번 더 강조한다 */
  .dates > button.on {
    font-weight: 700;
  }
  .dates > button.on .wd {
    opacity: 1;
  }
  .only-m {
    display: none !important;
  }
  .when-m {
    display: none;
  }

  .hero {
    position: sticky;
    top: var(--stack);
    z-index: 28;
    margin-top: 0.5rem;
    border-radius: var(--r-xl);
    overflow: hidden;
    --p: 0;
    view-transition-name: brief-hero;
    padding: calc(1.5rem - 0.6rem * var(--p)) 1.5rem 0 1.5rem;
  }
  .hero .row {
    display: flex;
    align-items: baseline;
    gap: 0.875rem;
    flex-wrap: wrap;
    min-height: 2rem;
  }
  .hero .row {
    flex-wrap: nowrap;
  }
  .hero h1 {
    flex: 0 0 auto;
    margin: 0;
    font-size: calc(2.125rem - 1rem * var(--p));
    font-weight: 700;
    letter-spacing: -0.025em;
    line-height: 1.2;
    white-space: nowrap;
  }
  .hero .when .nw {
    white-space: nowrap;
  }
  .hero .when {
    color: var(--t11);
    font-size: 13px;
    white-space: nowrap;
  }
  .swap {
    display: grid;
    flex: 0 1 auto;
    min-width: 0;
  }
  .swap > * {
    grid-area: 1/1;
    align-self: baseline;
    min-width: 0;
  }
  .swap .when {
    opacity: clamp(0, calc(1 - var(--p) * 2.2), 1);
  }
  .crumb {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
    white-space: nowrap;
    overflow: hidden;
    font-size: 1.125rem;
    font-weight: 600;
    opacity: clamp(0, calc((var(--p) - 0.55) * 2.6), 1);
    max-width: min(34rem, 42vw);
  }
  .crumb .sep {
    color: var(--t10);
    font-weight: 400;
  }
  .crumb b {
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .crumb .mono {
    color: var(--t10);
    font-weight: 400;
  }
  .crumb b.in {
    animation: crumb-in 0.32s var(--ease);
  }
  @keyframes crumb-in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  .hero .grow {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: 1.75rem;
    align-items: start;
    margin-top: 0.75rem;
    padding-bottom: 1.5rem;
    opacity: clamp(0, calc(1 - (var(--p) - 0.35) * 1.9), 1);
    transform: translateY(calc(-10px * var(--p)));
    transform-origin: top;
  }
  .hero.past .grow {
    pointer-events: none;
  }
  .hero .intro p {
    margin: 0.125rem 0;
    color: var(--t11);
    font-size: 0.9375rem;
    line-height: 1.65;
  }
  .intro a {
    color: var(--link);
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.625rem;
  }
  .tile {
    border-radius: var(--r-in);
    padding: 0.75rem 0.875rem;
    text-align: left;
    border: 1px solid var(--soft-bd);
    background: var(--soft-bg);
    box-shadow: var(--soft-sh);
  }
  button.tile {
    font: inherit;
    color: inherit;
    min-width: 0;
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease, opacity 0.2s ease,
      box-shadow 0.2s ease;
  }
  button.tile:hover {
    background: var(--hover);
  }
  /* 누른 칸은 먹색 알약처럼 뒤집고, 나머지는 살짝 물러나 지금 거르는 기준이 보이게 한다 */
  button.tile[aria-pressed="true"] {
    background: var(--pill-bg);
    color: var(--pill-fg);
    border-color: transparent;
    box-shadow: var(--pill-sh);
  }
  button.tile[aria-pressed="true"] .k,
  button.tile[aria-pressed="true"] .n small {
    color: inherit;
    opacity: 0.8;
  }
  .tiles.has-on .tile:not([aria-pressed="true"]) {
    opacity: 0.6;
  }
  button.tile:focus-visible,
  .mini button:focus-visible {
    outline: 2px solid var(--focus);
    outline-offset: 2px;
  }
  .mini button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0.1875rem 0.5rem;
    margin: 0 -0.5rem;
    border-radius: var(--pill);
    cursor: pointer;
  }
  .mini button:hover {
    background: var(--hover);
  }
  .mini button[aria-pressed="true"] {
    margin: 0;
    background: var(--pill-bg);
    color: var(--pill-fg);
  }
  .mini button[aria-pressed="true"] em {
    color: inherit;
  }

  .tile .k {
    font-size: 0.875rem;
    color: var(--t11);
    display: flex;
    align-items: center;
    gap: 0.375rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tile .n {
    font-family: var(--mono);
    font-size: 1.5rem;
    line-height: 1.25;
    letter-spacing: -0.02em;
    margin-top: 0.125rem;
  }
  .tile .n small {
    font-size: 0.8125rem;
    color: var(--t10);
    margin-left: 0.1875rem;
  }
  .tile.alert .n {
    color: var(--red);
  }
  .mini {
    position: absolute;
    right: 1.5rem;
    top: 0;
    height: 3.5rem;
    display: flex;
    align-items: center;
    gap: 0.625rem;
    white-space: nowrap;
    font-size: 0.75rem;
    color: var(--t11);
    opacity: clamp(0, calc((var(--p) - 0.62) * 2.8), 1);
    transform: translateY(calc(8px * (1 - var(--p))));
  }
  .mini em {
    font-style: normal;
    font-family: var(--mono);
    color: var(--t12);
    margin-left: 0.25rem;
  }
  .mini .alert em {
    color: var(--red);
  }
  /* 접힌 머리 둘째 줄: 오늘의 키워드(첫 줄 .mini 와 같이 --p 로 나타난다) */
  .mkw {
    position: absolute;
    left: 1.5rem;
    right: 1.5rem;
    top: 3.25rem;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: 0.25rem;
    font-size: 12px;
    color: var(--t11);
    opacity: clamp(0, calc((var(--p) - 0.62) * 2.8), 1);
    transform: translateY(calc(8px * (1 - var(--p))));
  }
  .mkw .lab {
    font-size: 12px;
    color: var(--t10);
    margin-right: 0.125rem;
  }
  .mkw .kw {
    height: 22px;
    padding: 0 0.4375rem;
    font-size: 12px;
    font-weight: 500;
    border-radius: var(--pill);
    background: var(--soft-bg);
    border: 1px solid var(--soft-bd);
    box-shadow: none;
  }
  .mkw .kw .mono {
    font-size: 10px;
    opacity: 0.6;
    margin-left: 0.25rem;
  }
  .mkw .kw[aria-pressed="true"] {
    box-shadow: none;
  }
  /* 키워드 and/or 토글 */
  .kwmode {
    display: inline-flex;
    align-items: center;
    height: 24px;
    padding: 2px;
    border-radius: var(--pill);
    background: var(--well-bg, var(--soft-bg));
    border: 1px solid var(--soft-bd);
  }
  /* 머리 큰 쪽: 제목 줄 오른쪽 끝(요약 칸 바로 위). 접히면 사라지고 접힌 줄의 토글이 대신한다 */
  /* 제목 줄 흐름에서 빼서, 접혀 투명해져도 분야 이름 자리를 먹지 않게 한다 */
  .rowmode {
    position: absolute;
    top: calc(1.5rem + 4px);
    right: 1.5rem;
    opacity: clamp(0, calc(1 - var(--p) * 2.2), 1);
  }
  .rowmode {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }
  .rowmode .kwmode {
    height: 32px;
  }
  /* 필터 초기화: 조용한 글자 단추, 걸린 필터가 없으면 흐리게 */
  .freset {
    height: 32px;
    padding: 0 0.75rem;
    border-radius: var(--pill);
    border: 1px solid var(--soft-bd);
    background: var(--soft-bg);
    color: var(--t11);
    font: inherit;
    font-size: 12px;
    cursor: pointer;
    transition: background-color 0.2s var(--ease), color 0.2s var(--ease),
      opacity 0.2s var(--ease);
  }
  .freset:hover:not(:disabled) {
    background: var(--hover);
    color: var(--t12);
  }
  .freset:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .freset:focus-visible {
    outline: 2px solid var(--focus);
    outline-offset: 2px;
  }
  /* 접힌 둘째 줄: 키워드는 오른쪽 정렬, 초기화는 왼쪽 끝 빈자리에 */
  /* .mini button 의 투명 배경·음수 여백을 쓰지 않는다 */
  .mini .freset {
    height: 24px;
    margin: 0;
    padding: 0 0.5rem;
    font-size: 11px;
    background: var(--soft-bg);
    border: 1px solid var(--soft-bd);
  }
  .mini .freset:hover:not(:disabled) {
    background: var(--hover);
  }
  .mini .freset:disabled:hover {
    background: var(--soft-bg);
  }
  .fltBody .fsum-r {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }
  .rowmode .kwmode button {
    font-size: 12px;
    padding: 0 0.625rem;
  }
  /* 접힌 첫 줄: 칸 바로 왼쪽. .mini button 의 음수 여백을 쓰지 않는다 */
  .mini .kwmode {
    margin-right: 0.25rem;
  }
  .mini .kwmode button,
  .mini .kwmode button[aria-pressed="true"] {
    margin: 0;
    padding: 0 0.5rem;
  }
  .rowmode .kwmode button:not([aria-pressed="true"]):hover,
  .mini .kwmode button:not([aria-pressed="true"]):hover {
    background: var(--hover);
  }
  .kwmode button {
    font-family: var(--mono);
    font-size: 11px;
    padding: 0 0.5rem;
    height: 100%;
    border: 0;
    border-radius: var(--pill);
    background: none;
    color: var(--t10);
    cursor: pointer;
    transition: background-color 0.2s var(--ease), color 0.2s var(--ease);
  }
  .kwmode button[aria-pressed="true"] {
    background: var(--pill-bg);
    color: var(--pill-fg);
  }
  .kwmode button:focus-visible,
  .kw:focus-visible {
    outline: 2px solid var(--focus);
    outline-offset: 2px;
  }
  /* 더하면 0건이 되는 키워드·칸 */
  /* 제외한 키워드·칸: 블로그 태그의 제외와 같은 점선·취소선 */
  .kws .kw.ex,
  .mkw .kw.ex,
  button.tile.ex,
  .mini button.ex {
    color: var(--t11);
    border: 1px dashed var(--t10);
    text-decoration: line-through;
    box-shadow: none;
  }
  .mini button.ex {
    margin: 0;
  }
  .kw.ex::before,
  .mini button.ex::before {
    content: "−";
    display: inline-block;
    margin-right: 0.25rem;
  }
  button.tile.ex .k {
    text-decoration: line-through;
  }
  .tiles.has-on .tile.ex {
    opacity: 1;
  }
  .kw.dead,
  button.tile.dead,
  .mini button.dead {
    opacity: 0.35;
    cursor: default;
  }
  .kw.dead:hover,
  button.tile.dead:hover,
  .mini button.dead:hover {
    background: var(--soft-bg);
  }
  .mini button.dead:hover {
    background: none;
  }
  .hero-space {
    height: 0;
  }
  .veil {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 27;
    height: 0;
    pointer-events: none;
    background: var(--page);
    opacity: 0;
    transition: opacity 0.2s var(--ease);
  }
  &.scrolled .veil {
    opacity: 1;
  }

  .dot {
    width: 7px;
    height: 7px;
    border-radius: var(--pill);
    background: var(--t10);
    flex: 0 0 auto;
    display: inline-block;
  }
  .dot.red {
    background: var(--red);
  }
  .dot.amber {
    background: var(--amber);
  }
  .dot.green {
    background: var(--green);
  }
  .kws {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.375rem;
    margin-top: 0.875rem;
  }
  .kws .lab {
    font-size: 13px;
    color: var(--t10);
    margin-right: 0.25rem;
  }
  /* 오늘의 키워드: 누르면 소식을 거르는 단추 */
  .kws .kw {
    font: inherit;
    color: inherit;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.25rem 0.75rem;
    border-radius: var(--pill);
    font-size: 0.875rem;
    font-weight: 500;
    background: var(--soft-bg);
    border: 1px solid var(--soft-bd);
    box-shadow: var(--soft-sh);
  }
  .kws .kw:hover {
    background: var(--hover);
  }
  .kws .kw.dead:hover {
    background: var(--soft-bg);
  }
  .kws .mono {
    font-size: 12px;
    opacity: 0.65;
  }
  .kws .kw[aria-pressed="true"] {
    background: var(--pill-bg);
    color: var(--pill-fg);
    border-color: transparent;
    box-shadow: var(--pill-sh);
  }
  .mkw .kw[aria-pressed="true"] {
    background: var(--pill-bg);
    color: var(--pill-fg);
    border-color: transparent;
  }
  .kw[aria-pressed="true"] .mono {
    color: inherit;
  }
  .legend {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
    margin-top: 0.5rem;
    font-size: 13px;
    color: var(--t10);
  }

  .layout {
    display: grid;
    grid-template-columns: 250px minmax(0, 1fr) 250px;
    gap: 1.5rem;
    align-items: start;
    padding-top: 1rem;
    view-transition-name: brief-body;
  }
  .lt,
  .rt {
    position: sticky;
    top: calc(var(--stack) + var(--hmin) + 0.75rem);
    display: grid;
    gap: 0.75rem;
  }
  .card {
    border-radius: var(--r-xl);
    padding: 0.75rem;
  }
  .card h4 {
    margin: 0.125rem 0.25rem 0.625rem;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--t10);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .totop-in {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    width: 100%;
    border: var(--dashed);
    background: none;
    border-radius: var(--pill);
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--t11);
    height: 0;
    opacity: 0;
    padding: 0;
    border-width: 0;
    overflow: hidden;
    margin: 0;
    transition: height 0.3s var(--ease), opacity 0.25s var(--ease),
      margin 0.3s var(--ease);
  }
  &.deep .totop-in {
    height: 2.25rem;
    opacity: 1;
    border-width: 1px;
    margin-bottom: 0.5rem;
  }
  .totop-in:hover {
    background: var(--hover);
    color: var(--t12);
  }
  .totop-in svg {
    width: 15px;
    height: 15px;
  }
  .search {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    border-radius: var(--pill);
    padding: 0.5rem 0.875rem;
    color: var(--t10);
  }
  .search input {
    border: 0;
    background: none;
    outline: 0;
    width: 100%;
    font: inherit;
    font-size: 0.9375rem;
    color: var(--t12);
  }
  .toc {
    margin-top: 0.375rem;
  }
  .toc a {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    border-radius: var(--r-in);
    padding: 0.4375rem 0.75rem;
    font-size: 0.9375rem;
    color: var(--t11);
    text-decoration: none;
  }
  .toc a:hover {
    background: var(--hover);
    color: var(--t12);
  }
  .toc a.on {
    background: var(--soft-bg);
    color: var(--t12);
    box-shadow: var(--soft-sh);
    font-weight: 600;
  }
  .toc a .mono {
    color: var(--t10);
  }

  .cal-h {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    margin: 0 0 0.375rem;
  }
  .cal-h select {
    appearance: none;
    -webkit-appearance: none;
    border: 1px solid var(--well-bd);
    background: var(--well-bg);
    box-shadow: var(--well-sh);
    border-radius: var(--pill);
    padding: 0.1875rem 0.6875rem;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
  }
  .cal-h .sp {
    flex: 1;
  }
  .cal-h button {
    width: 1.75rem;
    height: 1.75rem;
    border-radius: var(--pill);
    border: 0;
    background: none;
    color: var(--t11);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .cal-h button:hover {
    background: var(--hover);
    color: var(--t12);
  }
  .cal {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 1px;
    text-align: center;
  }
  .cal .wd {
    font-size: 12px;
    color: var(--t10);
    padding: 0.125rem 0;
  }
  .cal .wd.sun {
    color: var(--red);
  }
  .cal button {
    position: relative;
    height: 1.875rem;
    border: 0;
    background: none;
    border-radius: var(--pill);
    font-family: var(--mono);
    font-size: 12.5px;
    color: var(--t10);
    padding: 0;
    cursor: default;
  }
  .cal button.has {
    color: var(--t12);
    cursor: pointer;
    font-weight: 600;
  }
  .cal button.has::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: 2px;
    width: 4px;
    height: 4px;
    margin-left: -2px;
    border-radius: var(--pill);
    background: var(--t10);
  }
  .cal button.has:hover {
    background: var(--hover);
  }
  .cal button.on {
    background: var(--pill-bg);
    color: var(--pill-fg);
    box-shadow: var(--pill-sh);
  }
  .cal button.on::after {
    background: var(--pill-fg);
  }
  .cal-note {
    margin: 0.375rem 0.25rem 0;
    font-size: 12px;
    color: var(--t10);
  }

  .opt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin: 0 0 0.4375rem;
  }
  /* 이름 칸은 좁게 두고(긴 이름은 두 줄), 줄마다 글자를 양끝에 맞춰 벌린다. 남는 폭은 토글이 모두 쓴다 */
  .opt > .nm {
    flex: 0 0 2.75rem;
    display: flex;
    flex-direction: column;
    gap: 1px;
    font-size: 13px;
    line-height: 1.25;
    color: var(--t11);
  }
  .opt .nm .ln {
    display: flex;
    justify-content: space-between;
  }
  .opt > .tog,
  .opt > .stepper {
    flex: 1 1 auto;
    min-width: 0;
  }
  .tog {
    position: relative;
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    width: 9.25rem;
    height: 1.875rem;
    padding: 3px;
    border-radius: var(--pill);
    background: var(--well-bg);
    border: 1px solid var(--well-bd);
    box-shadow: var(--well-sh);
    flex: 0 0 auto;
  }
  .tog .thumb {
    position: absolute;
    top: 3px;
    bottom: 3px;
    left: 3px;
    width: calc((100% - 6px) / var(--n));
    border-radius: var(--pill);
    background: var(--pill-bg);
    box-shadow: var(--pill-sh);
    transform: translateX(calc(100% * var(--i)));
    transition: transform var(--dur, 380ms) cubic-bezier(0.4, 0, 0.2, 1);
  }
  .tog .l {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--t11);
    transition: color calc(var(--dur, 380ms) * 0.4) var(--ease);
    line-height: 1;
  }
  /* 날짜 줄처럼 알약이 거의 도착했을 때 글자색을 바꾼다 */
  .tog .l.on {
    color: var(--pill-fg);
    transition-delay: calc(var(--dur, 380ms) * 0.5);
  }
  /* 글자 크기 단추는 '가' 크기 차이만으로도 구분되게 2.5px 씩 벌린다 */
  .tog .l.f1 {
    font-size: 12px;
  }
  .tog .l.f2 {
    font-size: 14.5px;
  }
  .tog .l.f3 {
    font-size: 17px;
  }
  .tog .l.f4 {
    font-size: 19.5px;
  }
  .tog:hover .l:not(.on) {
    color: var(--t12);
  }
  /* 값이 셋 이상인 토글: 양옆 화살표 + 값마다 누르는 단추 */
  .stepper {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: 0 0 auto;
  }
  .stepper .tog {
    flex: 1 1 auto;
    width: auto;
    min-width: 0;
  }
  .opt > .tog {
    box-sizing: border-box;
    width: auto;
  }
  .stepper .arr {
    flex: 0 0 auto;
    width: 20px;
    height: 1.875rem;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 0;
    border-radius: var(--pill);
    background: none;
    color: var(--t11);
    cursor: pointer;
    transition: color 0.2s var(--ease), background-color 0.2s var(--ease),
      opacity 0.2s var(--ease);
  }
  .stepper .arr svg {
    width: 14px;
    height: 14px;
  }
  .stepper .arr:hover:not(:disabled) {
    background: var(--hover);
    color: var(--t12);
  }
  .stepper .arr:disabled {
    opacity: 0.3;
    cursor: default;
  }
  .tog.multi .l {
    padding: 0;
    border: 0;
    background: none;
    font-family: inherit;
    cursor: pointer;
  }
  .tog.multi:hover .l:not(.on) {
    color: var(--t11);
  }
  .tog.multi .l:not(.on):hover {
    color: var(--t12);
  }
  .tog.multi .l:focus-visible,
  .stepper .arr:focus-visible {
    outline: 2px solid var(--focus);
    outline-offset: 2px;
  }
  .saved {
    margin: 0.5rem 0.125rem 0;
    font-size: 12px;
    color: var(--t10);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .saved button {
    border: 0;
    background: none;
    color: var(--t11);
    font-size: 12px;
    text-decoration: underline;
    text-underline-offset: 2px;
    padding: 0;
  }

  .mid {
    min-width: 0;
  }
  .sections {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.25rem;
    font-size: var(--fs);
  }
  .sec {
    border-radius: var(--r-xl);
    padding: 1.375rem var(--gap-in) var(--gap-in);
  }
  .sec > h2 {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin: 0 0 0.25rem;
    padding-bottom: 0.875rem;
    border-bottom: 1px solid var(--hair);
    font-size: 1.35em;
    font-weight: 700;
    letter-spacing: -0.015em;
  }
  .sec > h2 .mono {
    font-weight: 400;
    color: var(--t10);
    font-size: 12px;
  }
  h3.sub {
    margin: 1.5rem 0 0.25rem;
    font-size: 1em;
    font-weight: 700;
  }
  h4.sub {
    margin: 1.125rem 0 0.125rem;
    font-size: 0.88em;
    font-weight: 600;
    color: var(--t11);
  }
  .note {
    margin: 0.625rem 0;
    padding: 0.125rem 0 0.125rem 0.875rem;
    border-left: 2px solid var(--hair);
    color: var(--t11);
    font-size: 0.86em;
    line-height: 1.65;
    max-width: var(--mw);
  }
  .note a,
  .item .body a,
  .fields a,
  .notes a {
    color: var(--link);
    text-decoration: underline;
    text-decoration-color: color-mix(in srgb, var(--link) 40%, transparent);
    text-underline-offset: 2px;
  }
  .item {
    margin-top: 0.75rem;
    padding: 1.25em 1.5em 1.375em;
    border-radius: var(--r-in);
    background: var(--soft-bg);
    border: 1px solid var(--soft-bd);
    box-shadow: var(--soft-sh);
  }
  .sec > h2 + .item {
    margin-top: 1rem;
  }
  .item .top {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-bottom: 0.3em;
  }
  .kind {
    display: inline-flex;
    align-items: center;
    gap: 0.3125rem;
    font-size: 0.78em;
    color: var(--t11);
    font-weight: 600;
  }
  .kind.red {
    color: var(--red);
    background: var(--red-bg);
    padding: 0.15em 0.65em 0.15em 0.55em;
    border-radius: var(--pill);
  }
  .kind.red .dot {
    background: var(--red);
  }
  .svc,
  .date {
    color: var(--t10);
    font-size: 0.74em;
  }
  .item h3 {
    margin: 0;
    font-size: 1.18em;
    font-weight: 700;
    line-height: 1.45;
    letter-spacing: -0.01em;
    max-width: calc(var(--mw) * 0.95);
  }
  .item h3 a {
    text-decoration: none;
  }
  .item h3 a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .item h3 a::after,
  .srcl a::after,
  .lk a::after {
    content: "↗";
    font-family: var(--mono);
    font-size: 0.75em;
    margin-left: 0.25em;
    color: var(--t10);
  }
  .item .orig {
    margin: 0.25em 0 0;
    color: var(--t10);
    font-size: 0.8em;
  }
  .item .body {
    margin: 0.5em 0 0;
    color: var(--t11);
    line-height: var(--lh);
    max-width: var(--mw);
    overflow-wrap: anywhere;
  }
  .fields {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.5em 1em;
    margin: 0.75em 0 0;
    font-size: 0.95em;
    line-height: var(--lh);
    max-width: calc(var(--mw) + 6em);
  }
  .fields dt {
    color: var(--t10);
    font-size: 0.85em;
    font-weight: 600;
    white-space: nowrap;
    padding-top: 0.15em;
  }
  .fields dd {
    margin: 0;
    color: var(--t11);
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .fields .fix dd {
    color: var(--t12);
  }
  .notes {
    margin: 0.5em 0 0;
    padding: 0;
    list-style: none;
    color: var(--t10);
    font-size: 0.8em;
  }
  mark {
    background: var(--red-bg);
    color: var(--red);
    border-radius: var(--r-xs);
    padding: 0 0.25em;
    font-weight: 600;
  }
  code {
    font-family: var(--mono);
    font-size: 0.82em;
    background: var(--well-bg);
    border: 1px solid var(--well-bd);
    border-radius: var(--r-xs);
    padding: 0 0.3em;
  }
  em.kw {
    font-style: normal;
    font-weight: 600;
    color: var(--t12);
    background: linear-gradient(transparent 58%, var(--kw-bg) 58%);
    padding: 0 0.06em;
  }
  em.hot {
    font-style: normal;
    font-weight: 600;
    color: var(--red);
  }
  &.no-kw .sections em.kw,
  &.no-kw .sections em.hot {
    font-weight: inherit;
    color: inherit;
    background: none;
  }
  .legend .off {
    display: none;
  }
  &.no-kw .legend .off {
    display: inline;
  }
  &.no-kw .legend > span:not(.off) {
    opacity: 0.55;
  }
  /* 제목만 보기: 제목을 누르면 그 소식만 자세히 펼친다(.open) */
  &.titles .item:not(.open) :is(.body, .fields, .notes, .orig) {
    display: none;
  }
  &.titles .item:not(.open) {
    padding: 0.75em 1.25em;
    margin-top: 0.5rem;
  }
  &.titles .item > h3 {
    position: relative;
    padding-right: 1.75em;
    cursor: pointer;
  }
  &.titles .item > h3:hover {
    color: var(--t11);
  }
  &.titles .item > h3::after {
    content: "";
    position: absolute;
    right: 0.375em;
    top: 0.45em;
    width: 0.45em;
    height: 0.45em;
    border-right: 1.5px solid var(--t10);
    border-bottom: 1.5px solid var(--t10);
    transform: rotate(45deg);
    transition: transform 0.2s var(--ease), top 0.2s var(--ease);
  }
  &.titles .item.open > h3::after {
    top: 0.7em;
    transform: rotate(-135deg);
  }
  .srcl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.375rem;
    margin-top: 0.75em;
  }
  .srcl .lab {
    font-size: 0.74em;
    color: var(--t10);
    margin-right: 0.125rem;
  }
  .srcl a {
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    padding: 0.15em 0.7em;
    border-radius: var(--pill);
    font-size: 0.78em;
    line-height: 1.5;
    text-decoration: none;
    color: var(--t12);
    background: var(--soft-bg);
    border: 1px solid var(--soft-bd);
    box-shadow: var(--soft-sh);
    transition: background-color 0.15s var(--ease);
  }
  .srcl a:hover {
    background: var(--hover);
  }
  .srcl a span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .srcl a .host {
    font-family: var(--mono);
    font-size: 0.88em;
    color: var(--t10);
    margin-left: 0.375rem;
    flex: 0 0 auto;
  }
  .srcl.long {
    flex-direction: column;
    align-items: flex-start;
  }
  /* 날짜 데이터를 기다리는 동안: 0.15초가 넘을 때만 본문을 살짝 흐린다(빠르면 깜빡이지 않게) */
  #page {
    transition: opacity 0.2s ease;
  }
  &.loading #page {
    opacity: 0.55;
    transition-delay: 0.15s;
  }
  /* 칸 필터 중에는 소제목·안내·링크 목록을 감추고 걸린 소식만 남긴다 */
  &.tile-on .sections :is(h3.sub, h4.sub, .note, .lk) {
    display: none;
  }
  /* 다른 날 브리핑 링크: 새 탭으로 열린다는 표시 */
  a.in[target="_blank"]::after {
    content: "↗";
    margin-left: 0.125em;
    font-size: 0.8em;
    opacity: 0.6;
  }
  /* 링크로 찾아온 소식: 잠깐 라임 테두리로 빛났다 사라진다 */
  .item.focus {
    animation: bf-focus 2.6s ease-out 1;
  }
  @keyframes bf-focus {
    0%,
    35% {
      outline: 3px solid var(--accent);
      outline-offset: 3px;
    }
    100% {
      outline: 3px solid transparent;
      outline-offset: 6px;
    }
  }
  /* 찾는 말 형광 표시 */
  mark.hl {
    background: color-mix(in srgb, var(--accent) 78%, transparent);
    color: var(--accent-text);
    border-radius: 3px;
    padding: 0 1px;
  }
  /* 고른 키워드 표시: 눌린 키워드 칩과 같은 먹색 알약 색(검색어 라임과 구분) */
  mark.hl.kwhl {
    background: var(--pill-bg);
    color: var(--pill-fg);
  }
  /* 카테고리 아래 '기간으로 찾기' */
  .rangebtn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4375rem;
    width: 100%;
    height: 2.25rem;
    margin-top: 0.5rem;
    border-radius: var(--pill);
    border: 1px solid var(--soft-bd);
    background: var(--soft-bg);
    box-shadow: var(--soft-sh);
    color: var(--t12);
    font: inherit;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
  }
  .rangebtn svg {
    width: 15px;
    height: 15px;
  }
  .rangebtn:hover {
    background: var(--hover);
  }
  /* 기간 찾기 창 */
  dialog.dlg {
    width: min(46rem, calc(100vw - 2rem));
    max-height: min(52rem, calc(100dvh - 2rem));
    padding: 0;
    border-radius: var(--r-xl);
    color: var(--t12);
    overflow: auto;
    overscroll-behavior: contain;
  }
  dialog.dlg::backdrop {
    background: rgba(0, 0, 0, 0.42);
    backdrop-filter: blur(2px);
  }
  dialog.dlg[open] {
    animation: bf-dlg-in 0.22s cubic-bezier(0.2, 0, 0, 1);
  }
  @keyframes bf-dlg-in {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.985);
    }
  }
  .dlg-in {
    display: grid;
    gap: 0.875rem;
    padding: 1.25rem var(--gap-in) var(--gap-in) 1.25rem;
    padding-right: 1.25rem;
  }
  .dlg-h {
    display: flex;
    align-items: center;
    gap: 0.625rem;
  }
  .dlg-h h3 {
    margin: 0;
    font-size: 1.125rem;
    font-weight: 700;
  }
  .dlg-src {
    font-size: 12px;
    color: var(--t10);
  }
  /* 닫기: 글자(×) 대신 그림으로 그려 동그라미 한가운데에 맞춘다 */
  .dlg-x {
    flex: none;
    display: grid;
    place-items: center;
    margin-left: auto;
    width: 2rem;
    height: 2rem;
    padding: 0;
    border-radius: var(--pill);
    border: 1px solid var(--soft-bd);
    background: var(--soft-bg);
    color: var(--t12);
    cursor: pointer;
  }
  .dlg-x:hover {
    background: var(--hover);
  }
  .rpre {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }
  .rpre button,
  .rcal-nav button,
  .rclear {
    font: inherit;
    font-size: 0.8125rem;
    font-weight: 500;
    padding: 0.3125rem 0.75rem;
    border-radius: var(--pill);
    border: 1px solid var(--soft-bd);
    background: var(--soft-bg);
    color: var(--t12);
    cursor: pointer;
  }
  .rpre button:hover,
  .rcal-nav button:hover,
  .rclear:hover {
    background: var(--hover);
  }
  .rcal-nav {
    display: flex;
    justify-content: space-between;
    margin-bottom: -2.375rem;
    position: relative;
    z-index: 1;
    pointer-events: none;
  }
  .rcal-nav button {
    display: grid;
    place-items: center;
    line-height: 1;
    pointer-events: auto;
    width: 2rem;
    height: 2rem;
    padding: 0;
    font-size: 1rem;
  }
  .rcal {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem;
  }
  .rcal h5 {
    margin: 0 0 0.5rem;
    height: 2rem;
    line-height: 2rem;
    text-align: center;
    font-size: 0.9375rem;
    font-weight: 600;
  }
  .rgrid {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    row-gap: 2px;
    text-align: center;
  }
  .rgrid .wd {
    font-size: 12px;
    color: var(--t10);
    padding-bottom: 0.25rem;
  }
  .rgrid .wd.sun {
    color: #d14343;
  }
  .rgrid button {
    position: relative;
    padding: 0;
    height: 2.25rem;
    border: 0;
    background: none;
    font-family: var(--mono);
    font-size: 13px;
    color: var(--t11);
    cursor: pointer;
  }
  .rgrid button:disabled {
    color: var(--t10);
    opacity: 0.4;
    cursor: default;
  }
  .rgrid button.has {
    color: var(--t12);
    font-weight: 600;
  }
  .rgrid button.has::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: 4px;
    width: 4px;
    height: 4px;
    margin-left: -2px;
    border-radius: var(--pill);
    background: var(--today);
  }
  .rgrid button:not(:disabled):not(.s):not(.e):hover > span {
    background: var(--hover);
  }
  /* 기간: 사이는 옅은 띠, 첫날·끝날은 먹색 알약(호텔 예약 달력처럼 이어 칠함) */
  /* 기간 표시: 첫날·끝날은 먹색 동그라미, 그 사이는 동그라미와 같은 높이의 라임 띠를 칸 뒤에 이어 깐다.
     줄 끝(토)·줄 처음(일)과 달의 처음·끝에서는 띠 끝을 둥글게 마감한다 */
  .rgrid {
    --band: color-mix(in srgb, var(--accent) 40%, transparent);
    --dot: 2.125rem;
    isolation: isolate;
  }
  .rgrid button > span {
    display: inline-grid;
    place-items: center;
    width: var(--dot);
    height: var(--dot);
    border-radius: var(--pill);
  }
  .rgrid button.in::before,
  .rgrid button.band::before {
    content: "";
    position: absolute;
    z-index: -1;
    top: 50%;
    left: 0;
    right: 0;
    height: var(--dot);
    margin-top: calc(var(--dot) / -2);
    background: var(--band);
  }
  .rgrid button.s.band::before {
    left: 50%;
  }
  .rgrid button.e.band::before {
    right: 50%;
  }
  .rgrid button.in:nth-child(7n + 7)::before,
  .rgrid button.in:last-child::before {
    right: 2px;
    border-radius: 0 var(--pill) var(--pill) 0;
  }
  .rgrid button.in:nth-child(7n + 1)::before,
  .rgrid span + button.in::before {
    left: 2px;
    border-radius: var(--pill) 0 0 var(--pill);
  }
  .rgrid button.s.band:nth-child(7n + 7)::before,
  .rgrid button.s.band:last-child::before,
  .rgrid button.e.band:nth-child(7n + 1)::before,
  .rgrid span + button.e.band::before {
    display: none;
  }
  .rgrid button.in {
    color: var(--t12);
  }
  .rgrid button.s > span,
  .rgrid button.e > span {
    background: var(--pill-bg);
    color: var(--pill-fg);
    box-shadow: var(--pill-sh);
  }
  .rgrid button.s::after,
  .rgrid button.e::after {
    background: var(--pill-fg);
  }
  .rgrid button.today:not(.s):not(.e) > span {
    box-shadow: inset 0 0 0 1.5px var(--today);
  }
  .rfoot {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--soft-bd);
  }
  .rsum {
    margin: 0 auto 0 0;
    font-size: 0.875rem;
    color: var(--t11);
  }
  .rrun {
    font: inherit;
    font-size: 0.9375rem;
    font-weight: 700;
    padding: 0.5rem 1.375rem;
    border: 0;
    border-radius: var(--pill);
    background: var(--pill-bg);
    color: var(--pill-fg);
    box-shadow: var(--pill-sh);
    cursor: pointer;
  }
  .rrun:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .rres:empty {
    display: none;
  }
  .rres {
    display: grid;
    gap: 0.75rem;
  }
  .rnote {
    margin: 0;
    font-size: 0.875rem;
    color: var(--t11);
  }
  .rnote b {
    color: var(--t12);
  }
  .rday {
    display: grid;
    gap: 0.375rem;
  }
  .rday h4 {
    display: flex;
    justify-content: space-between;
    margin: 0.25rem 0 0;
    font-family: var(--mono);
    font-size: 13px;
    font-weight: 600;
    color: var(--t11);
  }
  .rday h4 .mono {
    font-weight: 400;
  }
  .ritem {
    display: grid;
    gap: 0.25rem;
    text-align: left;
    font: inherit;
    color: var(--t12);
    padding: 0.625rem 0.875rem;
    border-radius: var(--r-in);
    border: 1px solid var(--soft-bd);
    background: var(--soft-bg);
    cursor: pointer;
  }
  .ritem:hover {
    background: var(--hover);
  }
  .ritem .rk {
    font-size: 12px;
    color: var(--t10);
  }
  .ritem b {
    font-size: 0.9375rem;
    font-weight: 600;
    line-height: 1.45;
  }
  .ritem .rs {
    font-size: 0.8125rem;
    line-height: 1.55;
    color: var(--t11);
  }
  @media (max-width: 640px) {
    dialog.dlg {
      width: 100vw;
      max-width: 100vw;
      max-height: 92dvh;
      margin: auto 0 0;
      border-radius: var(--r-xl) var(--r-xl) 0 0;
    }
    .rcal {
      grid-template-columns: minmax(0, 1fr);
    }
    .rcal > .mon:first-child {
      display: none;
    }
    .rfoot {
      flex-wrap: wrap;
    }
    .rsum {
      flex: 1 0 100%;
    }
    .rrun {
      margin-left: auto;
    }
  }

  /* 걸린 소식이 없을 때 */
  .sections > .empty {
    display: grid;
    justify-items: start;
    gap: 0.75rem;
    padding: 1.5rem;
    border-radius: var(--r-xl);
  }
  .sections > .empty p {
    margin: 0;
    color: var(--t11);
  }
  .sections > .empty button {
    font: inherit;
    font-size: 0.875rem;
    font-weight: 600;
    padding: 0.375rem 0.875rem;
    border: 0;
    border-radius: var(--pill);
    background: var(--pill-bg);
    color: var(--pill-fg);
    cursor: pointer;
  }
  /* 필터로 본문이 짧아져도 머리가 반쯤 접힌 채 멈추지 않게 본문 칸 높이를 화면 높이 이상으로 둔다 */
  .layout > .mid {
    min-height: 100vh;
  }
  details.more {
    margin-top: 1em;
  }
  details.more > summary {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    list-style: none;
    cursor: pointer;
    padding: 0.45em 0.9em;
    border: var(--dashed);
    /* 글이 여러 줄로 꺾여도 다른 판 안 칸과 같은 모서리(12px)를 쓴다 */
    border-radius: var(--r-in);
    font-size: 0.82em;
    font-weight: 500;
    color: var(--t11);
  }
  details.more > summary::-webkit-details-marker {
    display: none;
  }
  details.more > summary::before {
    content: "+";
    font-family: var(--mono);
  }
  details.more[open] > summary::before {
    content: "−";
  }
  details.more > summary:hover {
    background: var(--hover);
    color: var(--t12);
  }
  details.more > .in {
    margin-top: 0.25em;
    padding: 0;
    background: none;
    border: 0;
    box-shadow: none;
  }
  .lk {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .lk li {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25em 0.75em;
    justify-content: space-between;
    padding: 0.45em 0;
    border-top: 1px solid var(--hair);
    font-size: 0.88em;
    min-width: 0;
  }
  .lk li:first-child {
    border-top: 0;
  }
  .lk a {
    color: var(--t12);
    text-decoration: none;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .lk a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .lk .mono {
    color: var(--t10);
    white-space: nowrap;
  }
  .empty {
    border-radius: var(--r-xl);
    padding: 3.5rem 1.5rem;
    text-align: center;
    color: var(--t11);
  }
  .empty b {
    display: block;
    color: var(--t12);
    font-size: 1.125rem;
    margin-bottom: 0.25rem;
  }
  .hide {
    display: none !important;
  }
  .foot {
    margin-top: 2rem;
    text-align: center;
    color: var(--t10);
  }
  .m-tools {
    display: none;
  }
  .m-acts {
    display: none;
  }

  .sections .sec > h2,
  .sections .sec > h3.sub,
  .sections .sec > h4.sub,
  .sections .sec > .note,
  .sections .sec > .lk,
  .sections .sec > details.more > summary,
  .sections .more > .in > h3.sub,
  .sections .more > .in > h4.sub,
  .sections .more > .in > .note,
  .sections .more > .in > .lk {
    margin-left: 1rem;
    margin-right: 1rem;
  }

  .item .lead {
    color: var(--t12);
    font-weight: 600;
  }

  .item .no {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 2.1em;
    height: 1.55em;
    padding: 0 0.4em;
    border-radius: var(--pill);
    background: var(--well-bg);
    border: 1px solid var(--well-bd);
    font-family: var(--mono);
    font-size: 0.7em;
    color: var(--t11);
  }
  .item[data-tone] {
    box-shadow: inset 4px 0 0 var(--tone), var(--soft-sh);
    padding-left: calc(1.5em + 2px);
  }
  .item[data-tone="red"] {
    --tone: var(--red);
  }
  .item[data-tone="amber"] {
    --tone: var(--amber);
  }
  .item[data-tone="green"] {
    --tone: var(--green);
  }
  .legend .lg-tone {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
  }

  &:not(.no-kw) .sections em.kw.id,
  .legend em.kw.id {
    font-family: var(--mono);
    font-size: 0.84em;
    font-weight: 500;
    color: var(--t12);
    background: var(--well-bg);
    border: 1px solid var(--well-bd);
    border-radius: var(--r-xs);
    padding: 0.05em 0.35em;
  }

  .fab {
    position: fixed;
    right: 0.875rem;
    bottom: calc(0.875rem + env(safe-area-inset-bottom));
    z-index: 40;
    display: none;
    gap: 2px;
    padding: 4px;
    border-radius: var(--pill);
    box-shadow: var(--bar-sh), 0 12px 28px -10px rgba(0, 0, 0, 0.35);
    opacity: 0;
    transform: translateY(10px);
    pointer-events: none;
    transition: opacity 0.25s var(--ease), transform 0.3s var(--ease);
  }
  &.deep .fab {
    opacity: 1;
    transform: none;
    pointer-events: auto;
  }
  .fab button {
    width: 2.625rem;
    height: 2.625rem;
    border: 0;
    border-radius: var(--pill);
    background: none;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    color: var(--t12);
  }
  .fab button:active {
    background: var(--hover);
  }
  .fab svg {
    width: 18px;
    height: 18px;
  }
  .sheet {
    position: fixed;
    inset: 0;
    z-index: 50;
    pointer-events: none;
  }
  .sheet .scrim {
    position: absolute;
    inset: 0;
    background: var(--scrim);
    opacity: 0;
    transition: opacity 0.25s var(--ease);
  }
  .sheet .panel {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    max-height: 85vh;
    overflow: auto;
    border-radius: var(--r-xl) var(--r-xl) 0 0;
    padding: 0.5rem var(--gap-in) calc(1.25rem + env(safe-area-inset-bottom));
    background: var(--clay-bg);
    border: 1px solid var(--clay-bd);
    box-shadow: 0 -20px 40px -20px rgba(0, 0, 0, 0.35);
    transform: translateY(100%);
    transition: transform 0.34s var(--ease);
  }
  .sheet.open {
    pointer-events: auto;
  }
  .sheet.open .scrim {
    opacity: 1;
  }
  .sheet.open .panel {
    transform: none;
  }
  .sheet .grab {
    width: 2.5rem;
    height: 4px;
    border-radius: var(--pill);
    background: var(--hair);
    margin: 0.25rem auto 0.75rem;
  }
  .sheet .tabs {
    display: flex;
    margin-bottom: 0.875rem;
  }
  .sheet .tabs > button {
    flex: 1;
  }
  .sheet .cal button {
    height: 2.5rem;
    font-size: 14px;
  }
  .sheet .opt {
    margin-bottom: 0.625rem;
  }
  .sheet .tog {
    width: 11.5rem;
    height: 2.25rem;
  }
  .sheet .opt {
    justify-content: space-between;
  }
  .sheet .opt > .stepper {
    flex: 0 0 auto;
  }
  .sheet .stepper .tog {
    flex: 0 0 10rem;
  }
  .sheet .opt > .tog {
    flex: 0 0 calc(10rem + 60px);
  }
  .sheet .stepper .arr {
    display: flex;
    width: 28px;
    height: 2.25rem;
  }
  /* 떠 있는 필터 단추: 필터가 걸려 있으면 라임 점 */
  .fab .fab-flt {
    position: relative;
  }
  .fab .fdot {
    position: absolute;
    top: 9px;
    right: 9px;
    width: 7px;
    height: 7px;
    border-radius: var(--pill);
    background: var(--today);
    opacity: 0;
    transition: opacity 0.2s var(--ease);
  }
  &.flt-on .fab .fdot {
    opacity: 1;
  }
  /* 접힌 머리에 필터가 있는 넓은 화면에서는 필터 단추를 뺀다 */
  @media (min-width: 1024px) {
    .fab .fab-flt {
      display: none;
    }
  }
  /* 아래 창의 필터 탭 */
  .fltBody .fsum {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0 0.25rem 0.875rem;
    font-size: 13px;
    color: var(--t11);
  }
  .fltBody .fsum b {
    margin-left: 0.25rem;
    font-weight: 600;
    color: var(--t12);
  }
  .fltBody .fhead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 2rem;
    margin: 0 0.25rem 0.5rem;
    font-size: 13px;
    color: var(--t10);
  }
  .fltBody .tiles {
    margin-bottom: 1.25rem;
  }
  .fltBody .fsum .kwmode {
    height: 32px;
  }
  .fltBody .fsum .kwmode button {
    font-size: 12px;
    padding: 0 0.75rem;
  }
  .fltBody .kws {
    margin: 0 0 1rem;
  }

  @media (max-width: 1279px) {
    .layout {
      grid-template-columns: 200px minmax(0, 1fr) 200px;
    }
    /* 오른쪽 판이 200px 로 줄면 이름 옆 남는 폭(약 100px)에 맞춘다 */
    .stepper .arr {
      display: none;
    }
  }
  /* 오른쪽 판이 200px 일 때만: 달력 머리(연·월 선택+화살표 둘)가 판 안쪽 176px 를 넘지 않게 여백과 단추를 줄인다.
     모바일 아래 창 달력은 손가락으로 누르니 그대로 둔다 */
  @media (min-width: 1024px) and (max-width: 1279px) {
    .rt .cal-h select {
      padding-left: 0.375rem;
      padding-right: 0.375rem;
    }
    .rt .cal-h button {
      width: 1.5rem;
      height: 1.5rem;
    }
  }
  @media (max-width: 1180px) {
    .hero .grow {
      grid-template-columns: minmax(0, 1fr);
    }
    .crumb {
      max-width: min(22rem, 30vw);
    }
    .mini {
      gap: 0.5rem;
    }
  }
  @media (max-width: 1023px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
      padding-top: 0.75rem;
    }
    .lt,
    .rt {
      display: none;
    }
    .m-tools {
      display: grid;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }
    .m-tools .toc {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
      margin: 0;
    }
    .m-acts {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
    }
    .mbtn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.4375rem;
      height: 2.5rem;
      border-radius: var(--pill);
      font-size: 0.9375rem;
      font-weight: 600;
      background: var(--soft-bg);
      border: 1px solid var(--soft-bd);
      box-shadow: var(--soft-sh);
    }
    .mbtn svg {
      width: 16px;
      height: 16px;
    }
    .m-tools .toc a {
      white-space: nowrap;
      padding: 0.375rem 0.75rem;
      background: var(--soft-bg);
      border: 1px solid var(--soft-bd);
      border-radius: var(--pill);
      font-size: 0.875rem;
    }
    .fab {
      display: flex;
    }
    .only-m {
      display: inline-flex !important;
    }
    .only-d {
      display: none !important;
    }
    .sec {
      padding: 1rem var(--gap-in) var(--gap-in);
    }
    .sections .sec > h2,
    .sections .sec > h3.sub,
    .sections .sec > h4.sub,
    .sections .sec > .note,
    .sections .sec > .lk,
    .sections .sec > details.more > summary,
    .sections .more > .in > h3.sub,
    .sections .more > .in > h4.sub,
    .sections .more > .in > .note,
    .sections .more > .in > .lk {
      margin-left: 0.5rem;
      margin-right: 0.5rem;
    }
    .item {
      padding: 1em 1em 1.125em;
    }
    .srcbar {
      gap: 0.25rem;
    }
    .srcs {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr));
    }
    .srcs > button {
      padding: 0.3125rem 0.5rem;
      font-size: 0.875rem;
    }
    .datenav {
      width: 100%;
      gap: 0.25rem;
    }
    .datenav .dates {
      flex: 1 1 auto;
    }
    .dates .wd {
      display: none;
    }
    .dates {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: minmax(0, 1fr);
    }
    .dates .old {
      display: none;
    }
    .dates > button {
      padding: 0.25rem 0.25rem;
    }
    .todaybtn {
      padding: 0 0.625rem;
    }
    .todaybtn svg {
      display: none;
    }
    .hero .row .when {
      display: none;
    }
    .crumb {
      max-width: none;
      font-size: 0.9375rem;
    }
    .swap {
      flex: 1 1 auto;
    }
    .hero .when-m {
      display: block;
      white-space: normal;
      margin-bottom: 0.5rem;
    }
    .hero {
      padding: calc(1.125rem - 0.4rem * var(--p)) var(--gap-in) 0;
    }
    .hero .row {
      padding: 0 0.25rem;
    }
    .hero .grow > div:first-child {
      padding: 0 0.25rem;
    }
    .hero h1 {
      font-size: calc(1.625rem - 0.5rem * var(--p));
    }
    .hero .grow {
      padding-bottom: var(--gap-in);
    }
    .tiles {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.5rem;
    }
    .tile {
      padding: 0.5rem 0.625rem;
    }
    .tile .k {
      font-size: 0.8125rem;
    }
    .tile .n {
      font-size: 1.25rem;
    }
    .mini,
    .mkw {
      display: none;
    }
    .rowmode {
      top: 1rem;
      right: calc(var(--gap-in) + 0.25rem);
    }
    .sheet .panel > .mbtn {
      width: 100%;
      margin-top: 0.5rem;
    }
    .fields {
      grid-template-columns: minmax(0, 1fr);
    }
    .fields dt {
      padding-top: 0.25rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
      animation: none !important;
    }
  }

  padding: 0.5rem 0 4rem;
  color: var(--t12);
  line-height: 1.65;
  font-size: 16px;
  .mid {
    min-width: 0;
  }
  .sections {
    user-select: text;
  }
  .sec {
    scroll-margin-top: calc(var(--stack) + var(--hmin) + 1rem);
  }
  .sheet:not(.open) {
    visibility: hidden;
  }
  .sheet.open {
    visibility: visible;
  }
  button:disabled {
    cursor: default;
  }
`
