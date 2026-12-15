import styled from "@emotion/styled"
import { css, Theme } from "@emotion/react"
import { zIndexes } from "src/styles/zIndexes"

export const readingStyles = ({ theme }: { theme: Theme }) => css`
  .summary,
  .children {
    font-size: calc(var(--bf-fs, 17px) * 0.88);
    line-height: var(--bf-lh, 1.8);
  }
  .reason {
    font-size: max(12px, calc(var(--bf-fs, 17px) * 0.8));
    line-height: var(--bf-lh, 1.8);
  }
  .summary,
  .reason {
    max-width: var(--bf-mw, 44em);
  }
  .linked-issues {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px dashed ${theme.surfaces.hairline};
    font-size: 14px;
    line-height: 1.7;
  }
  .linked-label {
    display: block;
    color: ${theme.colors.gray10};
    font-size: 12px;
    margin-bottom: 4px;
  }
  .linked-item + .linked-item {
    margin-top: 8px;
  }
  .linked-item a {
    position: relative;
    z-index: 2;
    color: ${theme.surfaces.link};
  }
  .linked-item i {
    display: inline-block;
    width: 6px;
    height: 6px;
    margin-right: 6px;
    border-radius: 50%;
    vertical-align: middle;
  }
  .reason {
    margin: 4px 0 0;
    color: ${theme.colors.gray11};
  }
  .hl {
    color: inherit;
    background: ${theme.surfaces.accent}${theme.scheme === "dark" ? "42" : "b3"};
    border-radius: 2px;
    padding: 0 1px;
  }
  .summary,
  .reason,
  .children,
  .linked-issues,
  h3 {
    overflow-wrap: anywhere;
    word-break: keep-all;
  }
`
export const Wrapper = styled.div`
  ${readingStyles}
  padding: 8px 0 64px;
  color: ${({ theme }) => theme.colors.gray12};
  font-size: 14px;
  button,
  input,
  select {
    font: inherit;
    box-sizing: border-box;
  }
  button,
  a,
  select {
    -webkit-tap-highlight-color: ${({ theme }) => theme.surfaces.hairline};
  }
  button:disabled {
    opacity: 0.35;
    cursor: default;
  }
  button:focus-visible,
  input:focus-visible,
  a:focus-visible,
  select:focus-visible {
    outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
    outline-offset: 2px;
  }
  .mono {
    font: 12px/18px ${({ theme }) => theme.variables.monoFont};
    color: ${({ theme }) => theme.colors.gray10};
  }
  .strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 5px;
    border-radius: 24px;
    view-transition-name: src-bar;
    ${({ theme }) => theme.surfaces.clay}
  }
  .sources > button,
  .sources .ind > span {
    height: 34px;
    padding: 0 14px;
    font-size: 15px;
    font-weight: 600;
  }
  .sources .ind > span {
    padding: 0;
  }
  /* 개수의 라임 바탕은 고른 칸에만 둔다(브리핑·블로그와 같게) */
  .sources > button .count {
    background: none;
    color: inherit;
    opacity: 0.7;
  }
  .find {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 42px;
    padding: 0 14px;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    border-radius: 999px;
    color: ${({ theme }) => theme.colors.gray10};
    ${({ theme }) => theme.surfaces.well}
  }
  .find svg {
    flex-shrink: 0;
    width: 16px;
    height: 16px;
  }
  .find input {
    width: 100%;
    min-width: 0;
    color: ${({ theme }) => theme.colors.gray12};
    background: none;
    border: 0;
    font-size: 15px;
  }
  .find button {
    display: grid;
    place-items: center;
    border-radius: 999px;
  }
  .cols {
    display: grid;
    grid-template-columns: 250px minmax(0, 1fr) 250px;
    gap: 24px;
    align-items: start;
    padding-top: 16px;
  }
  .lt,
  .rt,
  .filter-controls {
    display: grid;
    gap: 12px;
    min-width: 0;
  }
  .lt,
  .rt {
    position: sticky;
    top: calc(3.75rem + 12px + var(--issue-header-offset, 0px));
    max-height: calc(100dvh - 3.75rem - 24px - var(--issue-header-offset, 0px));
    overflow-y: auto;
    scrollbar-width: none;
    /* 스크롤 칸에 판 그림자가 잘리지 않게 여백을 둔다 */
    margin: 0 -16px;
    padding: 0 16px 32px;
  }
  .lt {
    view-transition-name: sidebar-left;
  }
  .lt::-webkit-scrollbar,
  .rt::-webkit-scrollbar {
    display: none;
  }
  .filter-panel {
    display: grid;
    gap: 12px;
    min-width: 0;
  }
  .filter-controls {
    gap: 16px;
  }
  .mobile-actions {
    display: none;
  }
  .filter-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-left: 4px;
    font-size: 13px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.gray10};
  }
  .filter-head > span {
    margin-right: auto;
  }
  .rt {
    view-transition-name: sidebar-right;
  }
  .panel {
    padding: 12px;
    border-radius: 24px;
    ${({ theme }) => theme.surfaces.clay}
  }
  .panel > h3,
  .view-settings > h3,
  .issue-calendar > h3 {
    margin: 2px 4px 10px;
    font-size: 13px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.gray10};
  }
  .filter-group > h3 {
    margin: 0 4px 8px;
    font-size: 13px;
    color: ${({ theme }) => theme.colors.gray10};
  }
  .state-list button {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    box-sizing: border-box;
    min-height: 36px;
    padding: 7px 12px;
    font-size: 15px;
    line-height: 22px;
    border-radius: 12px;
    color: ${({ theme }) => theme.colors.gray11};
    font-weight: 500;
  }
  .state-list .name {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .state-list .mono {
    margin-left: auto;
  }
  i {
    display: inline-block;
    flex-shrink: 0;
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .state-list button:hover:not(:disabled),
  .briefing-links a:hover {
    ${({ theme }) => theme.surfaces.hover}
  }
  .state-list button[data-state="include"] {
    ${({ theme }) => theme.surfaces.claySoft} color: ${({ theme }) =>
      theme.colors.gray12};
    font-weight: 600;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chips button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 12px;
    border-radius: 999px;
    font-size: 13px;
    max-width: 100%;
    overflow-wrap: anywhere;
    ${({ theme }) => theme.surfaces.claySoft}
  }
  .chips button[data-state="include"] {
    ${({ theme }) => theme.surfaces.activePill} .mono {
      color: inherit;
    }
  }
  .state-list button[data-state="exclude"],
  .chips button[data-state="exclude"] {
    color: ${({ theme }) => theme.colors.gray11};
    border: 1px dashed ${({ theme }) => theme.colors.gray8};
    .name {
      text-decoration: line-through;
    }
    .name::before {
      content: "−";
      display: inline-block;
      margin-right: 4px;
    }
  }
  .mid {
    min-width: 0;
    padding: 24px 12px 12px;
  }
  .heading {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    padding: 0 16px 16px;
  }
  .heading h1 {
    font-size: 24px;
    line-height: 32px;
    font-weight: 700;
  }
  .reset-button {
    height: 32px;
    padding: 0 12px;
    border-radius: 999px;
    font-size: 12px;
    color: ${({ theme }) => theme.colors.gray11};
    ${({ theme }) => theme.surfaces.claySoft}
  }
  .reset-button:disabled {
    box-shadow: none;
  }
  .to-top,
  .range-button {
    display: flex;
    gap: 7px;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 36px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 600;
    ${({ theme }) => theme.surfaces.claySoft}
  }
  .to-top {
    border: 1px dashed ${({ theme }) => theme.surfaces.hairline};
    background: none;
    box-shadow: none;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.gray11};
  }
  .to-top svg,
  .range-button svg {
    width: 15px;
    height: 15px;
  }
  .selected-date {
    margin: 0;
    padding: 0 12px;
    text-align: right;
    overflow-wrap: anywhere;
  }
  .group-title {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 20px 16px 10px;
    font-size: 15px;
    font-weight: 600;
    border-top: 1px solid ${({ theme }) => theme.surfaces.hairline};
  }
  section + section {
    margin-top: 20px;
  }
  .collection {
    display: grid;
    gap: 8px;
  }
  .collection[data-view="bundle"] {
    gap: 12px;
  }
  .collection[data-view="grid"] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .collection[data-view="bento"] {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: 166px;
    grid-auto-flow: dense;
    gap: 12px;
  }
  .collection[data-view="title"] {
    gap: 2px;
  }
  article[data-view="small"] .linked-issues,
  article[data-view="large"] .linked-issues {
    display: flex;
    align-items: baseline;
    gap: 4px 8px;
    flex-wrap: wrap;
  }
  article[data-view="small"] .linked-item,
  article[data-view="large"] .linked-item {
    margin: 0;
    min-width: 0;
  }
  .calendar-heading {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-bottom: 6px;
  }
  .calendar-heading select {
    min-width: 0;
    border-radius: 999px;
    appearance: none;
    font-size: 14px;
    font-weight: 600;
    padding: 3px 11px;
    color: ${({ theme }) => theme.colors.gray12};
    ${({ theme }) => theme.surfaces.well}
  }
  .range-nav button {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border-radius: 999px;
    ${({ theme }) => theme.surfaces.claySoft}
  }
  .calendar-heading button {
    display: grid;
    place-items: center;
    flex: 0 0 28px;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: none;
    color: ${({ theme }) => theme.colors.gray11};
  }
  .calendar-heading button:first-of-type {
    margin-left: auto;
  }
  .calendar-heading h3 {
    font-size: 14px;
    padding: 4px;
  }
  .calendar {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    text-align: center;
    gap: 1px;
    color: ${({ theme }) => theme.colors.gray10};
  }
  .calendar button,
  .calendar > span {
    position: relative;
    height: 30px;
    text-align: center;
  }
  .calendar .weekday {
    height: auto;
    padding: 2px 0;
    font-size: 12px;
  }
  .calendar .sunday {
    color: ${({ theme }) => (theme.scheme === "dark" ? "#ff6369" : "#d6383e")};
  }
  .calendar button {
    padding: 0;
    font: 12.5px/30px ${({ theme }) => theme.variables.monoFont};
    border-radius: 999px;
    color: ${({ theme }) => theme.colors.gray12};
  }
  .calendar button.has-issues {
    font-weight: 600;
  }
  .calendar button:hover:not(:disabled) {
    ${({ theme }) => theme.surfaces.hover}
  }
  .calendar button[aria-pressed="true"] {
    ${({ theme }) => theme.surfaces.activePill}
  }
  .calendar button.today {
    box-shadow: inset 0 0 0 1.5px ${({ theme }) => theme.surfaces.accent};
    opacity: 1;
  }
  .day-dots {
    position: absolute;
    bottom: 2px;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    gap: 2px;
  }
  .day-dots i {
    width: 4px;
    height: 4px;
  }
  .note {
    font-size: 12px;
    line-height: 18px;
    padding: 8px 4px 0;
    margin: 0;
    color: ${({ theme }) => theme.colors.gray10};
  }
  .calendar-note,
  .saved {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    color: ${({ theme }) => theme.colors.gray10};
    font-size: 12px;
    line-height: 18px;
  }
  .calendar-note {
    margin: 6px 4px 0;
  }
  .calendar-note p {
    margin: 0;
  }
  .today-button,
  .saved button {
    flex-shrink: 0;
    padding: 0;
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.gray11};
    font-size: 12px;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .briefing-links a {
    display: flex;
    justify-content: space-between;
    padding: 10px 12px;
    border-radius: 12px;
  }
  .empty {
    padding: 48px 16px;
    text-align: center;
    color: ${({ theme }) => theme.colors.gray11};
    line-height: 2;
  }
  .empty button {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .setting {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 7px;
  }
  .setting-name {
    flex: 0 0 44px;
    display: flex;
    flex-direction: column;
    gap: 1px;
    font-size: 13px;
    line-height: 1.25;
    color: ${({ theme }) => theme.colors.gray11};
  }
  .name-line {
    display: flex;
    justify-content: space-between;
  }
  .stepper {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: 1 1 auto;
    min-width: 0;
  }
  .stepper .arr {
    display: grid;
    place-items: center;
    flex: 0 0 20px;
    width: 20px;
    height: 30px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: none;
    color: ${({ theme }) => theme.colors.gray11};
  }
  .tog {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--n), minmax(0, 1fr));
    flex: 1 1 auto;
    min-width: 0;
    height: 30px;
    padding: 3px;
    border-radius: 999px;
    ${({ theme }) => theme.surfaces.well}
  }
  .tog .thumb {
    position: absolute;
    top: 3px;
    bottom: 3px;
    left: 3px;
    width: calc((100% - 6px) / var(--n));
    border-radius: 999px;
    transform: translateX(calc(100% * var(--i)));
    transition: transform 380ms cubic-bezier(0.4, 0, 0.2, 1);
    ${({ theme }) => theme.surfaces.activePill}
  }
  .tog button {
    position: relative;
    display: grid;
    place-items: center;
    min-width: 0;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: none;
    font-size: 12.5px;
    line-height: 1;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.gray11};
    transition: color 150ms ease;
  }
  .tog button.on {
    ${({ theme }) => theme.surfaces.activePill}
    background: none;
    box-shadow: none;
  }
  .tog button:not(.on):hover,
  .stepper .arr:hover:not(:disabled),
  .calendar-heading button:hover:not(:disabled) {
    color: ${({ theme }) => theme.colors.gray12};
    ${({ theme }) => theme.surfaces.hover}
  }
  .saved {
    margin: 8px 2px 0;
  }
  .collapsed-header {
    position: fixed;
    top: calc(3.75rem + 12px);
    left: 50%;
    transform: translateX(-50%);
    box-sizing: border-box;
    width: calc(100% - 32px);
    max-width: 1648px;
    z-index: ${zIndexes.header - 2};
    border-radius: 24px;
    padding: 12px;
    opacity: 0;
    visibility: hidden;
    ${({ theme }) => theme.surfaces.bar}
  }
  .collapsed-header[data-visible="true"] {
    opacity: 1;
    visibility: visible;
  }
  .collapsed-title {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .collapsed-title strong {
    font-size: 18px;
    font-weight: 600;
  }
  .compact-filters {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 8px;
  }
  .compact-filters .filter-head {
    gap: 6px;
  }
  .compact-filters .filter-head > span {
    display: none;
  }
  .compact-filters .reset-button,
  .compact-filters .filter-mode {
    height: 24px;
  }
  .compact-filters .filter-mode {
    padding: 2px;
  }
  .compact-filters .filter-mode > button,
  .compact-filters .filter-mode .ind > span {
    height: 20px;
    padding: 0 8px;
    font-size: 12px;
  }
  .compact-filters .filter-mode .ind > span {
    padding: 0;
  }
  .compact-filters h3 {
    display: none;
  }
  .compact-filters .states {
    min-width: 0;
  }
  .compact-filters .state-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .compact-filters .state-list button {
    min-height: 24px;
    height: 24px;
    font-size: 12px;
    padding: 0 8px;
    width: auto;
    gap: 6px;
  }
  .compact-filters .tag-group {
    min-width: 0;
  }
  .compact-filters .chips {
    gap: 4px;
  }
  .compact-filters .chips button {
    height: 24px;
    padding: 0 8px;
    font-size: 12px;
  }
  .floating-actions {
    display: none;
  }
  .issue-dialog {
    color: ${({ theme }) => theme.colors.gray12};
    padding: 20px;
    border-radius: 24px;
    max-width: calc(100vw - 24px);
    max-height: calc(100dvh - 32px);
    overflow: auto;
    box-sizing: border-box;
    ${({ theme }) => theme.surfaces.clay}
  }
  .issue-dialog::backdrop {
    background: ${({ theme }) => theme.surfaces.hairline};
    backdrop-filter: blur(4px);
  }
  .issue-dialog[open] {
    animation: issue-enter 0.2s ease-out;
  }
  .dialog-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
  }
  .dialog-heading h2 {
    font-size: 18px;
    font-weight: 600;
  }
  .dialog-heading button {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 999px;
    ${({ theme }) => theme.surfaces.claySoft}
  }
  /* 브리핑의 아래 창과 같은 모양: 화면 아래에 붙고 손잡이·탭·닫기 순서 */
  .issue-sheet {
    width: 100%;
    max-width: 100%;
    max-height: 85dvh;
    margin: auto 0 0;
    padding: 8px 12px calc(20px + env(safe-area-inset-bottom));
    border-radius: 24px 24px 0 0;
  }
  .issue-sheet::backdrop {
    backdrop-filter: none;
    background: rgba(0, 0, 0, 0.5);
  }
  .grab {
    width: 40px;
    height: 4px;
    margin: 4px auto 12px;
    border-radius: 999px;
    overflow: hidden;
    text-indent: 100%;
    white-space: nowrap;
    background: ${({ theme }) => theme.surfaces.hairline};
  }
  .sheet-close {
    width: 100%;
    height: 40px;
    margin-top: 12px;
    text-align: center;
    border-radius: 999px;
    font-size: 15px;
    font-weight: 600;
    ${({ theme }) => theme.surfaces.claySoft}
  }
  .issue-sheet .issue-calendar > h3,
  .issue-sheet .view-settings > h3 {
    display: none;
  }
  .issue-sheet .issue-calendar .calendar button {
    height: 40px;
    font-size: 14px;
    line-height: 40px;
  }
  .issue-sheet .tog,
  .issue-sheet .stepper .arr {
    height: 36px;
  }
  .sheet-tabs {
    display: flex;
    margin-bottom: 16px;
    > button {
      flex: 1;
    }
  }
  .range-dialog {
    width: 720px;
  }
  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .presets button,
  .range-dialog footer button {
    border-radius: 999px;
    padding: 8px 12px;
    font-size: 12px;
    ${({ theme }) => theme.surfaces.claySoft}
  }
  .range-nav {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin: 12px 0;
  }
  .range-calendars {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
  }
  .range-dialog footer {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    margin-top: 16px;
  }
  .range-dialog footer button:last-child {
    ${({ theme }) => theme.surfaces.activePill}
  }
  @keyframes issue-enter {
    from {
      opacity: 0;
      transform: translateY(16px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  /* 넓은 화면은 왼쪽 판의 필터가 늘 보이므로 접힌 머리에는 제목만 둔다 */
  @media (min-width: 1024px) {
    .collapsed-header .compact-filters {
      display: none;
    }
  }
  @media (min-width: 1024px) and (max-width: 1279px) {
    .cols {
      grid-template-columns: 200px minmax(0, 1fr) 200px;
    }
    .rt .stepper .arr {
      display: none;
    }
    .rt .calendar-heading select {
      padding-left: 6px;
      padding-right: 6px;
    }
    .rt .calendar-heading button {
      flex-basis: 24px;
      width: 24px;
      height: 24px;
    }
    .collection article[data-view="small"] {
      grid-template-columns: minmax(0, 1fr);
      .progress {
        max-width: 260px;
      }
    }
  }
  @media (max-width: 1023px) {
    .cols {
      display: block;
      padding-top: 12px;
    }
    .rt,
    .lt .tag-group,
    .lt .filter-group h3,
    .lt .to-top {
      display: none;
    }
    .lt {
      position: static;
      max-height: none;
      overflow: visible;
      margin: 0 0 12px;
      padding: 0;
    }
    .lt .filter-panel {
      padding: 0;
      background: none;
      border: 0;
      box-shadow: none;
      border-radius: 0;
    }
    .lt .filter-controls {
      gap: 8px;
    }
    .mobile-actions {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .mobile-actions button {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      min-width: 0;
      height: 40px;
      border-radius: 999px;
      font-size: 15px;
      font-weight: 600;
      ${({ theme }) => theme.surfaces.claySoft}
    }
    .mobile-actions svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
    .lt .state-list {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 4px;
    }
    .lt .state-list button {
      padding: 7px 10px;
      font-size: 13px;
      gap: 6px;
    }
    .lt .state-list button[data-state="none"] {
      ${({ theme }) => theme.surfaces.claySoft}
    }
    .floating-actions {
      position: fixed;
      z-index: ${zIndexes.header - 1};
      right: 14px;
      bottom: calc(14px + env(safe-area-inset-bottom));
      display: flex;
      gap: 4px;
      padding: 4px;
      border-radius: 999px;
      ${({ theme }) => theme.surfaces.glassStrong}
    }
    .floating-actions button {
      position: relative;
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      border-radius: 999px;
    }
    .floating-actions svg {
      width: 18px;
      height: 18px;
    }
    .active-dot {
      position: absolute;
      right: 5px;
      top: 5px;
      width: 6px;
      height: 6px;
      background: ${({ theme }) => theme.surfaces.accent};
    }
    .collapsed-header {
      padding: 12px;
    }
    .compact-filters .tag-group {
      display: none;
    }
    /* 초기화·AND/OR 는 제목 줄 오른쪽, 진행 상태 바로 위에 둔다 */
    .compact-filters .filter-head {
      position: absolute;
      top: 12px;
      right: 12px;
    }
  }
  @media (max-width: 767px) {
    .strip {
      flex-direction: column;
      align-items: stretch;
      gap: 6px;
    }
    .sources {
      display: flex;
      > button {
        flex: 1;
        padding: 0 4px;
      }
      > button,
      .ind > span {
        height: 32px;
        font-size: 14px;
      }
    }
    .mid {
      padding: 16px 8px 8px;
    }
    .heading {
      padding: 0 8px 12px;
    }
    .group-title {
      padding: 16px 8px 10px;
    }
    .collection[data-view="grid"],
    .collection[data-view="bento"] {
      grid-template-columns: minmax(0, 1fr);
      grid-auto-rows: auto;
    }
    .collapsed-title {
      gap: 8px;
    }
    .range-calendars {
      grid-template-columns: minmax(0, 1fr);
    }
    .range-calendars > :last-of-type {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    &,
    *,
    *::before,
    *::after {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
  }
`
