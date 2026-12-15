import { CSSProperties, useEffect, useState } from "react"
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
// 브리핑과 같은 규칙: 네 글자 이상이면 두 줄로 나눈다
const nameLines = (label: string) =>
  label.replace(/ /g, "").length >= 4
    ? label.split(" ")
    : [label.replace(/ /g, "")]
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
            <span className="setting-name">
              {nameLines(option.label).map((line) => (
                <span className="name-line" key={line}>
                  {Array.from(line).map((letter, i) => (
                    <span key={i}>{letter}</span>
                  ))}
                </span>
              ))}
            </span>
            <div className="stepper">
              <button
                type="button"
                className="arr"
                disabled={index === 0}
                onClick={() => step(-1)}
                aria-label={`${option.label} 줄이기`}
              >
                ‹
              </button>
              <div
                className="tog"
                role="radiogroup"
                aria-label={option.label}
                style={
                  { "--n": option.vals.length, "--i": index } as CSSProperties
                }
              >
                <span className="thumb" aria-hidden="true" />
                {option.vals.map((value, i) => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={index === i}
                    aria-label={key === "fs" ? `${value}px` : option.names[i]}
                    key={value}
                    className={index === i ? "on" : ""}
                    style={
                      key === "fs"
                        ? { fontSize: `${12 + i * 2.5}px` }
                        : undefined
                    }
                    onClick={() => update({ ...values, [key]: value })}
                  >
                    {option.names[i]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="arr"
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
      <p className="saved">
        <span>이 브라우저에 자동 저장됨</span>
        <button type="button" onClick={() => update(defaults())}>
          기본값
        </button>
      </p>
    </div>
  )
}
