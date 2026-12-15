import { useEffect, useState } from "react"
import { OPTS, STORE } from "../Briefing/render"

const keys = ["fs", "lh", "mw"]
const defaults = () =>
  Object.fromEntries(keys.map((key) => [key, OPTS[key].def]))
export function useIssuePreferences() {
  const [values, setValues] = useState(defaults)
  useEffect(() => {
    const read = () => {
      let next = defaults()
      try {
        const saved = JSON.parse(localStorage.getItem(STORE) || "{}")
        next = Object.fromEntries(
          keys.map((key) => [
            key,
            OPTS[key].vals.includes(saved?.[key]) ? saved[key] : OPTS[key].def,
          ])
        )
      } catch {
        /* 저장한 값이 없으면 기본값을 쓴다. */
      }
      setValues(next)
      const root = document.documentElement
      root.style.setProperty("--bf-fs", `${next.fs}px`)
      root.style.setProperty("--bf-lh", next.lh)
      root.style.setProperty("--bf-mw", next.mw)
    }
    read()
    window.addEventListener("storage", read)
    return () => window.removeEventListener("storage", read)
  }, [])
  const update = (next: Record<string, string>) => {
    setValues(next)
    const root = document.documentElement
    root.style.setProperty("--bf-fs", `${next.fs}px`)
    root.style.setProperty("--bf-lh", next.lh)
    root.style.setProperty("--bf-mw", next.mw)
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || "{}")
      localStorage.setItem(STORE, JSON.stringify({ ...saved, ...next }))
    } catch {
      /* 저장할 수 없어도 현재 화면에는 적용한다. */
    }
  }
  return { values, update }
}
export default function ViewSettings({
  values,
  update,
}: ReturnType<typeof useIssuePreferences>) {
  return (
    <div className="view-settings">
      <h3>보기 설정</h3>
      {keys.map((key) => {
        const option = OPTS[key],
          index = option.vals.indexOf(values[key])
        const step = (delta: number) =>
          update({ ...values, [key]: option.vals[index + delta] })
        return (
          <div className="setting" key={key}>
            <span>{option.label}</span>
            <div className="stepper">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => step(-1)}
                aria-label={`${option.label} 줄이기`}
              >
                ‹
              </button>
              <output
                aria-live="polite"
                style={
                  key === "fs" ? { fontSize: `${values.fs}px` } : undefined
                }
              >
                {key === "fs" ? `가 ${values.fs}` : option.names[index]}
              </output>
              <button
                type="button"
                disabled={index === option.vals.length - 1}
                onClick={() => step(1)}
                aria-label={`${option.label} 늘리기`}
              >
                ›
              </button>
            </div>
          </div>
        )
      })}
      <button
        className="default-settings"
        type="button"
        onClick={() => update(defaults())}
      >
        기본값
      </button>
    </div>
  )
}
