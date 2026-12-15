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
  padding: 12px 0 64px;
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
  .find {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 40px;
    padding: 0 16px;
    width: 320px;
    max-width: 100%;
    box-sizing: border-box;
    border-radius: 999px;
    color: ${({ theme }) => theme.colors.gray10};
    ${({ theme }) => theme.surfaces.well}
  }
  .find svg {
    flex-shrink: 0;
    font-size: 18px;
  }
  .find input {
    width: 100%;
    min-width: 0;
    color: ${({ theme }) => theme.colors.gray12};
    background: none;
    border: 0;
    font-size: 14px;
  }
  .find button {
    display: grid;
    place-items: center;
    border-radius: 999px;
  }
  .cols {
    display: grid;
    grid-template-columns: 230px minmax(0, 1fr) 250px;
    gap: 24px;
    align-items: start;
    padding-top: 12px;
  }
  .lt,
  .rt,
  .filter-controls {
    display: grid;
    gap: 12px;
    min-width: 0;
  }
  .lt {
    view-transition-name: sidebar-left;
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
  .view-settings > h3 {
    font-size: 13px;
    font-weight: 600;
    padding: 4px 4px 8px;
    color: ${({ theme }) => theme.colors.gray11};
  }
  .state-list button {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    box-sizing: border-box;
    min-height: 40px;
    padding: 0 12px;
    border-radius: 12px;
    color: ${({ theme }) => theme.colors.gray11};
    font-weight: 500;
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
    min-height: 30px;
    padding: 4px 12px;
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
  .heading-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
  }
  .sheet-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .reset-button,
  .to-top,
  .range-button,
  .today-button,
  .default-settings {
    border-radius: 999px;
    padding: 8px 12px;
    font-size: 12px;
    ${({ theme }) => theme.surfaces.claySoft}
  }
  .reset-button:disabled {
    box-shadow: none;
  }
  .to-top {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: center;
  }
  .selected-date {
    padding: 0 16px 12px;
    font-size: 12px;
    color: ${({ theme }) => theme.colors.gray11};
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
    padding-bottom: 8px;
  }
  .calendar-heading select {
    min-width: 0;
    border-radius: 999px;
    font-size: 12px;
    padding: 4px;
    color: ${({ theme }) => theme.colors.gray12};
    ${({ theme }) => theme.surfaces.well}
  }
  .calendar-heading button,
  .range-nav button {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border-radius: 999px;
    ${({ theme }) => theme.surfaces.claySoft}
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
    font: 12px/32px ${({ theme }) => theme.variables.monoFont};
    color: ${({ theme }) => theme.colors.gray10};
  }
  .calendar button,
  .calendar > span {
    position: relative;
    height: 36px;
    text-align: center;
    font-size: 12px;
  }
  .calendar button {
    border-radius: 999px;
    color: ${({ theme }) => theme.colors.gray12};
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
    bottom: 3px;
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
  .today-button {
    margin-top: 8px;
  }
  .range-button {
    width: 100%;
    text-align: center;
    margin-top: 12px;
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
    min-height: 48px;
    font-size: 12px;
  }
  .stepper {
    display: flex;
    align-items: center;
    border-radius: 999px;
    padding: 3px;
    ${({ theme }) => theme.surfaces.well}
  }
  .stepper button {
    display: grid;
    place-items: center;
    width: 28px;
    height: 32px;
    padding: 0;
    border-radius: 999px;
  }
  .stepper output {
    display: grid;
    place-items: center;
    min-width: 56px;
    min-height: 32px;
    border-radius: 999px;
    ${({ theme }) => theme.surfaces.claySoft}
  }
  .default-settings {
    display: block;
    margin: 12px auto 0;
  }
  .collapsed-header {
    position: fixed;
    top: calc(3.75rem + 12px);
    left: 50%;
    transform: translateX(-50%);
    width: calc(100% - 48px);
    max-width: 1584px;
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
    font-size: 16px;
    font-weight: 600;
  }
  .collapsed-title .reset-button {
    margin-left: auto;
  }
  .compact-filters {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 16px;
    margin-top: 8px;
  }
  .compact-filters .panel {
    background: none;
    border: 0;
    box-shadow: none;
    padding: 0;
  }
  .compact-filters h3 {
    display: none;
  }
  .compact-filters .states {
    flex-shrink: 0;
  }
  .compact-filters .state-list {
    display: flex;
    gap: 4px;
  }
  .compact-filters .state-list button {
    min-height: 22px;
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
    min-height: 22px;
    padding: 0 8px;
    font-size: 12px;
  }
  .floating-actions,
  .mobile-tool {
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
  .issue-sheet {
    width: 480px;
    margin: auto auto 12px;
  }
  .sheet-tabs {
    display: flex;
    margin-bottom: 16px;
    > button {
      flex: 1;
    }
  }
  .sheet-actions {
    margin-bottom: 12px;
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
  @media (min-width: 1024px) and (max-width: 1350px) {
    .cols {
      grid-template-columns: 180px minmax(0, 1fr) 220px;
      gap: 12px;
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
      padding-top: 8px;
    }
    .rt,
    .lt .tag-group,
    .lt h3,
    .lt .to-top {
      display: none;
    }
    .lt {
      margin-bottom: 8px;
    }
    .lt .state-list {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 4px;
    }
    .lt .state-list button {
      padding: 0 8px;
      font-size: 12px;
      gap: 6px;
    }
    .mobile-tool {
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: 999px;
      font-size: 18px;
      ${({ theme }) => theme.surfaces.claySoft}
    }
    .floating-actions {
      position: fixed;
      z-index: ${zIndexes.header - 1};
      right: 16px;
      bottom: calc(20px + env(safe-area-inset-bottom));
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
      width: 40px;
      height: 40px;
      border-radius: 999px;
      font-size: 20px;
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
    .issue-sheet {
      padding-bottom: calc(20px + env(safe-area-inset-bottom));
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
        height: 38px;
        padding: 0 4px;
        font-size: 13px;
      }
    }
    .find {
      width: 100%;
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
    .collapsed-header {
      width: calc(100% - 24px);
    }
    .collapsed-title {
      gap: 8px;
    }
    .collapsed-title strong {
      font-size: 14px;
    }
    .collapsed-title .filter-mode > button {
      padding: 0 8px;
      font-size: 12px;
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
