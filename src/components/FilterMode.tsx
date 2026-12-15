import SlidingTabs from "./SlidingTabs"

export type FilterModeValue = "and" | "or"

const modes = [
  { key: "and", label: "AND" },
  { key: "or", label: "OR" },
]
type Props = {
  mode: FilterModeValue
  onChange: (mode: FilterModeValue) => void
}

// 어느 쪽을 눌러도 반대쪽으로 바뀐다
export default function FilterMode({ mode, onChange }: Props) {
  return (
    <SlidingTabs
      small
      className="filter-mode"
      items={modes}
      value={mode}
      onChange={() => onChange(mode === "and" ? "or" : "and")}
      label="필터 결합 방식"
    />
  )
}
