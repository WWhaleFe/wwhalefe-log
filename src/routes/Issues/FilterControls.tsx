import { useTheme } from "@emotion/react"
import { ReactNode } from "react"
import Tooltip from "src/components/Tooltip"
import { ISSUE_COLORS } from "./colors"
import { Incident, ISSUE_STATES } from "./incidents"
import { FilterKind, filterOption, IssueFilters, nextFilter } from "./filters"

const STATES = {
  none: { label: "선택 안 함", hint: "누르면 포함 · 우클릭하면 제외" },
  include: { label: "포함", hint: "포함 중 · 한 번 더 누르면 제외" },
  exclude: { label: "제외", hint: "제외 중 · 한 번 더 누르면 해제" },
}
export default function FilterControls({
  incidents,
  filters,
  onChange,
  products,
  types,
  compact = false,
  actions,
}: {
  incidents: Incident[]
  filters: IssueFilters
  onChange: (patch: Partial<IssueFilters>) => void
  products: string[]
  types: string[]
  compact?: boolean
  actions: ReactNode
}) {
  const theme = useTheme()
  const option = (kind: FilterKind, value: string, mark?: ReactNode) => {
    const { state, count, disabled } = filterOption(
      incidents,
      filters,
      kind,
      value
    )
    const { label, hint } = STATES[state]
    return (
      <Tooltip hoverOnly key={value} content={hint}>
        <button
          type="button"
          disabled={disabled}
          data-state={state}
          aria-label={`${value} ${count}건, 현재 ${label}`}
          onClick={() => onChange(nextFilter(filters, kind, value, "cycle"))}
          onContextMenu={(event) => {
            event.preventDefault()
            onChange(nextFilter(filters, kind, value, "exclude"))
          }}
        >
          {mark}
          <span className="name">{value}</span>
          <span className="mono">{count}</span>
        </button>
      </Tooltip>
    )
  }
  return (
    <div className={`filter-controls${compact ? " compact-filters" : ""}`}>
      <div className="filter-head">
        <span>필터</span>
        {actions}
      </div>
      <div className="filter-group states">
        <h3>진행 상태</h3>
        <div className="state-list">
          {ISSUE_STATES.map((value) =>
            option(
              "states",
              value,
              <i style={{ background: ISSUE_COLORS[theme.scheme][value] }} />
            )
          )}
        </div>
      </div>
      {[
        { label: "유형", className: "types", values: types },
        { label: "제품", className: "products", values: products },
      ].map(({ label, className, values }) =>
        values.length ? (
          <div
            className={`filter-group tag-group ${className}`}
            key={className}
          >
            <h3>{label}</h3>
            <div className="chips">
              {values.map((value) => option("tags", value))}
            </div>
          </div>
        ) : null
      )}
    </div>
  )
}
