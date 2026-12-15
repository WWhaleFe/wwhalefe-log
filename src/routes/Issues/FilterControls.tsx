import { useTheme } from "@emotion/react"
import SlidingTabs from "src/components/SlidingTabs"
import { ISSUE_COLORS } from "./colors"
import { Incident, ISSUE_STATES } from "./incidents"
import { filterOption, IssueFilters, toggleValue } from "./filters"

const modes = [
  { key: "or", label: "OR" },
  { key: "and", label: "AND" },
]
export function FilterMode({
  mode,
  onChange,
}: {
  mode: IssueFilters["mode"]
  onChange: (mode: IssueFilters["mode"]) => void
}) {
  return (
    <SlidingTabs
      className="filter-mode"
      items={modes}
      value={mode}
      onChange={() => onChange(mode === "and" ? "or" : "and")}
      label="필터 결합 방식"
    />
  )
}
export default function FilterControls({
  incidents,
  filters,
  onChange,
  products,
  types,
  compact = false,
}: {
  incidents: Incident[]
  filters: IssueFilters
  onChange: (patch: Partial<IssueFilters>) => void
  products: string[]
  types: string[]
  compact?: boolean
}) {
  const theme = useTheme()
  return (
    <div className={`filter-controls${compact ? " compact-filters" : ""}`}>
      <div className="panel states">
        <h3>진행 상태</h3>
        <div className="state-list">
          {ISSUE_STATES.map((value) => {
            const option = filterOption(incidents, filters, "states", value)
            return (
              <button
                type="button"
                key={value}
                disabled={option.disabled}
                aria-pressed={filters.states.includes(value)}
                onClick={() =>
                  onChange({ states: toggleValue(filters.states, value) })
                }
              >
                <i style={{ background: ISSUE_COLORS[theme.scheme][value] }} />
                {value}
                <span className="mono">{option.count}</span>
              </button>
            )
          })}
        </div>
      </div>
      {[
        { label: "유형", className: "types", values: types },
        { label: "제품", className: "products", values: products },
      ].map(({ label, className, values }) =>
        values.length ? (
          <div className={`panel tag-group ${className}`} key={className}>
            <h3>{label}</h3>
            <div className="chips">
              {values.map((value) => {
                const option = filterOption(incidents, filters, "tags", value)
                return (
                  <button
                    type="button"
                    key={value}
                    disabled={option.disabled}
                    aria-pressed={filters.tags.includes(value)}
                    onClick={() =>
                      onChange({ tags: toggleValue(filters.tags, value) })
                    }
                  >
                    {value}
                    <span className="mono">{option.count}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : null
      )}
    </div>
  )
}
