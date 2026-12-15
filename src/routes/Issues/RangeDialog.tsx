import { useEffect, useState } from "react"
import { addDays, isoOf, rangeLimit, RANGE_MAX_DAYS } from "../Briefing/render"
import { Incident } from "./incidents"
import IssueCalendar, { shiftMonth } from "./IssueCalendar"
import IssueSheet from "./IssueSheet"

export default function RangeDialog({
  open,
  onClose,
  incidents,
  today,
  from,
  to,
  onApply,
}: {
  open: boolean
  onClose: () => void
  incidents: Incident[]
  today: string
  from: string
  to: string
  onApply: (from: string, to: string) => void
}) {
  const [start, setStart] = useState("")
  const [end, setEnd] = useState("")
  const [month, setMonth] = useState("2026-12")
  useEffect(() => {
    if (!open) return
    setStart(from)
    setEnd(to)
    setMonth((from || today || "2026-12").slice(0, 7))
  }, [open, from, to, today])
  const [y, m] = month.split("-").map(Number)
  const limit = rangeLimit({ y, m: m - 1, start, end })
  const pick = (day: string) => {
    if (!start || end) {
      setStart(day)
      setEnd("")
    } else {
      setStart(day < start ? day : start)
      setEnd(day < start ? start : day)
    }
  }
  const preset = (value: string) => {
    if (!today) return
    const [year, number] = today.split("-").map(Number)
    const first = isoOf(year, number - 1, 1)
    const nextStart =
      value === "month"
        ? first
        : value === "last"
        ? shiftMonth(first.slice(0, 7), -1) + "-01"
        : addDays(today, -(Number(value) - 1))
    const nextEnd =
      value === "last"
        ? addDays(first, -1)
        : value === "month"
        ? addDays(shiftMonth(first.slice(0, 7), 1) + "-01", -1)
        : today
    setStart(nextStart)
    setEnd(nextEnd)
    setMonth(nextStart.slice(0, 7))
  }
  return (
    <IssueSheet open={open} title="기간으로 찾기" onClose={onClose} range>
      <div className="presets">
        {[
          ["7", "최근 7일"],
          ["30", "최근 30일"],
          ["month", "이번 달"],
          ["last", "지난 달"],
        ].map(([value, label]) => (
          <button
            type="button"
            key={value}
            disabled={!today}
            onClick={() => preset(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="range-nav">
        <button
          type="button"
          aria-label="기간 이전 달"
          onClick={() => setMonth(shiftMonth(month, -1))}
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="기간 다음 달"
          onClick={() => setMonth(shiftMonth(month, 1))}
        >
          ›
        </button>
      </div>
      <div className="range-calendars">
        {[month, shiftMonth(month, 1)].map((value) => (
          <IssueCalendar
            key={value}
            month={value}
            incidents={incidents}
            today={today}
            onDay={pick}
            range={{ start, end }}
            rangeLimit={limit}
          />
        ))}
      </div>
      <p className="note" aria-live="polite">
        {start
          ? `${start}${end ? ` - ${end}` : " - 끝 날을 고르세요"}`
          : "시작 날과 끝 날을 고르세요"}{" "}
        · 최대 {RANGE_MAX_DAYS}일
      </p>
      <footer>
        <button type="button" onClick={onClose}>
          취소
        </button>
        <button
          type="button"
          disabled={!start || !end}
          onClick={() => {
            onApply(start, end)
            onClose()
          }}
        >
          적용
        </button>
      </footer>
    </IssueSheet>
  )
}
