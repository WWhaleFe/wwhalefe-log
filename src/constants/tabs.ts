import { MdArticle, MdOutlineReportProblem, MdViewList } from "react-icons/md"

export const tabs = [
  { key: "blog", label: "Blog", href: "/", Icon: MdArticle },
  {
    key: "issues",
    label: "Issues",
    href: "/issues",
    Icon: MdOutlineReportProblem,
  },
  { key: "briefing", label: "Briefing", href: "/briefing", Icon: MdViewList },
] as const

export type TabKey = typeof tabs[number]["key"]

export const activeTabFor = (path: string, issue = false): TabKey => {
  const pathname = path.split(/[?#]/)[0]
  if (pathname.startsWith("/briefing")) return "briefing"
  if (issue) return "issues"
  return tabs.find(({ href }) => href !== "/" && (pathname === href || pathname.startsWith(`${href}/`)))?.key ?? "blog"
}
