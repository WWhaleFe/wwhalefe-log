import { SchemeType, TIssue } from "src/types"

export const ISSUE_COLORS: Record<
  SchemeType,
  Record<TIssue["state"], string>
> = {
  light: { "진행 중": "#c92f36", "해결책 있음": "#9a6000", 해결됨: "#2a7d47" },
  dark: { "진행 중": "#ff6369", "해결책 있음": "#f1a10d", 해결됨: "#4cc38a" },
}
