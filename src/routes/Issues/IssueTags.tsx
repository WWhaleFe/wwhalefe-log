import styled from "@emotion/styled"
import { TPost } from "src/types"
import { Incident } from "./incidents"
import { filterOption, IssueFilters } from "./filters"
import { getIssueTags } from "./tags"

export type IssueTagControls = {
  incidents: Incident[]
  filters: IssueFilters
  onToggle: (tag: string) => void
  onExclude: (tag: string) => void
}

export default function IssueTags({
  post,
  controls,
}: {
  post: TPost
  controls: IssueTagControls
}) {
  const tags = getIssueTags(post)
  if (!tags.length) return null
  return (
    <Chips className="issue-tags" aria-label={`${post.title} 태그`}>
      {tags.map((tag) => (
        <button
          type="button"
          key={tag}
          aria-pressed={controls.filters.tags.includes(tag)}
          disabled={
            filterOption(controls.incidents, controls.filters, "tags", tag)
              .disabled
          }
          onClick={(event) => {
            event.stopPropagation()
            controls.onToggle(tag)
          }}
          title="누르면 이 태그로 거르기, 우클릭하면 제외"
          onContextMenu={(event) => {
            event.preventDefault()
            controls.onExclude(tag)
          }}
        >
          {tag}
        </button>
      ))}
    </Chips>
  )
}

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
  grid-column: 1 / -1;
  &.issue-tags button {
    position: relative;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    min-height: 24px;
    box-sizing: border-box;
    padding: 2px 8px;
    border: 1px solid ${({ theme }) => theme.surfaces.hairline};
    border-radius: 999px;
    font-size: 12px;
    line-height: 18px;
    overflow-wrap: anywhere;
    color: ${({ theme }) => theme.colors.gray11};
  }
  &.issue-tags button[aria-pressed="true"] {
    ${({ theme }) => theme.surfaces.activePill}
  }
`
