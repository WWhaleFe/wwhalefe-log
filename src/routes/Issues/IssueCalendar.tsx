import { useTheme } from "@emotion/react"
import { isoOf, WD } from "../Briefing/render"
import { Incident, ISSUE_STATES } from "./incidents"
import { incidentDates } from "./filters"
import { ISSUE_COLORS } from "./colors"

export const shiftMonth = (month: string, delta: number) => {
  const [year, number] = month.split("-").map(Number)
  const date = new Date(year, number - 1 + delta, 1)
  return isoOf(date.getFullYear(), date.getMonth(), 1).slice(0, 7)
}
export default function IssueCalendar({
  incidents,
  month,
  onMonth,
  today,
  day,
  onDay,
  range,
  rangeLimit,
  onRange,
}: {
  incidents: Incident[]
  month: string
  onMonth?: (month: string) => void
  today: string
  day?: string
  onDay: (day: string) => void
  range?: { start: string; end: string }
  rangeLimit?: string[] | null
  onRange?: () => void
}) {
  const theme = useTheme()
  const [year, number] = month.split("-").map(Number)
  const dates = incidents.flatMap(incidentDates).sort()
  const minMonth = dates[0]?.slice(0, 7) || month
  const maxMonth = dates[dates.length - 1]?.slice(0, 7) || month
  const minYear = Math.min(Number(minMonth.slice(0, 4)), year)
  const maxYear = Math.max(Number(maxMonth.slice(0, 4)), year)
  const months = Array.from({ length: 12 }, (_, index) =>
    String(index + 1).padStart(2, "0")
  ).filter(
    (value) =>
      (minMonth <= `${year}-${value}` && `${year}-${value}` <= maxMonth) ||
      Number(value) === number
  )
  const moveYear = (next: string) => {
    const value = `${next}-${String(number).padStart(2, "0")}`
    onMonth?.(value < minMonth ? minMonth : value > maxMonth ? maxMonth : value)
  }
  return (
    <div className="issue-calendar">
      <div className="calendar-heading">
        {onMonth ? (
          <>
            <select
              aria-label="연도"
              value={year}
              onChange={(event) => moveYear(event.target.value)}
            >
              {Array.from(
                { length: maxYear - minYear + 1 },
                (_, index) => minYear + index
              ).map((value) => (
                <option key={value} value={value}>
                  {value}년
                </option>
              ))}
            </select>
            <select
              aria-label="월"
              value={String(number).padStart(2, "0")}
              onChange={(event) => onMonth(`${year}-${event.target.value}`)}
            >
              {months.map((value) => (
                <option key={value} value={value}>
                  {Number(value)}월
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-label="이전 달"
              disabled={month <= minMonth}
              onClick={() => onMonth(shiftMonth(month, -1))}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="다음 달"
              disabled={month >= maxMonth}
              onClick={() => onMonth(shiftMonth(month, 1))}
            >
              ›
            </button>
          </>
        ) : (
          <h3>
            {year}년 {number}월
          </h3>
        )}
      </div>
      <div className="calendar">
        {WD.map((label) => (
          <span key={label}>{label}</span>
        ))}
        {Array.from(
          { length: new Date(year, number - 1, 1).getDay() },
          (_, index) => (
            <span key={`blank-${index}`} />
          )
        )}
        {Array.from(
          { length: new Date(year, number, 0).getDate() },
          (_, index) => {
            const date = isoOf(year, number - 1, index + 1)
            const events = incidents.filter((incident) =>
              incidentDates(incident).includes(date)
            )
            const states = ISSUE_STATES.filter((state) =>
              events.some((incident) => incident.state === state)
            )
            const selected =
              day === date ||
              (!!range?.start &&
                (range.end
                  ? date >= range.start && date <= range.end
                  : date === range.start))
            const disabled = range
              ? !!rangeLimit && (date < rangeLimit[0] || date > rangeLimit[1])
              : !events.length
            return (
              <button
                key={date}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                className={date === today ? "today" : ""}
                aria-label={`${date}, 이슈 ${events.length}건${
                  date === today ? ", 오늘" : ""
                }`}
                onClick={() => onDay(date)}
              >
                {index + 1}
                <span className="day-dots">
                  {states.map((state) => (
                    <i
                      key={state}
                      style={{ background: ISSUE_COLORS[theme.scheme][state] }}
                    />
                  ))}
                </span>
              </button>
            )
          }
        )}
      </div>
      {onMonth && (
        <button
          className="today-button"
          type="button"
          onClick={() => today && onMonth(today.slice(0, 7))}
          disabled={!today}
        >
          오늘
        </button>
      )}
      {!range && (
        <p className="note">
          점이 있는 날에 발생하거나 해결된 이슈가 있습니다.
        </p>
      )}
      {onRange && (
        <button className="range-button" type="button" onClick={onRange}>
          기간으로 찾기
        </button>
      )}
    </div>
  )
}
