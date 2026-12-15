import styled from "@emotion/styled"
import { TIssue } from "src/types"
import { ISSUE_COLORS } from "./colors"
import { ISSUE_STATES } from "./incidents"

export const issueDate = (value?: string) => {
  if (!value) return ""
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? ""
    : `${date.getMonth() + 1}월 ${date.getDate()}일`
}

type Props = {
  state: TIssue["state"]
  occurredAt: string
  resolvedAt?: string
  variant?: "full" | "compact" | "dots"
}

export default function IssueProgress({
  state,
  occurredAt,
  resolvedAt,
  variant = "full",
}: Props) {
  const current = ISSUE_STATES.indexOf(state)
  return (
    <Progress
      data-variant={variant}
      state={state}
      role="img"
      aria-label={`진행 상태: ${state}, 발생 ${issueDate(occurredAt)}${
        resolvedAt ? `, 해결 ${issueDate(resolvedAt)}` : ""
      }`}
    >
      {["발생", "해결책", "해결"].map((label, index) => (
        <li
          key={label}
          data-done={index <= current}
          data-current={index === current}
          aria-hidden="true"
        >
          <i />
          {variant !== "dots" && (
            <>
              <span>{label}</span>
              <time>
                {index === 0
                  ? issueDate(occurredAt)
                  : index === 2
                  ? issueDate(resolvedAt)
                  : ""}
              </time>
            </>
          )}
        </li>
      ))}
    </Progress>
  )
}

const Progress = styled.ol<{ state: TIssue["state"] }>`
  --issue: ${({ theme, state }) => ISSUE_COLORS[theme.scheme][state]};
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  width: 100%;
  min-width: 100px;
  align-self: center;
  padding: 0;
  margin: 0;
  list-style: none;
  font-size: 12px;
  line-height: 16px;
  text-align: center;
  color: ${({ theme }) => theme.colors.gray10};
  li {
    position: relative;
    display: flex;
    align-items: center;
    flex-direction: column;
    gap: 4px;
  }
  li + li::before {
    content: "";
    position: absolute;
    right: 50%;
    top: 5px;
    width: 100%;
    border-top: 1px dashed ${({ theme }) => theme.colors.gray8};
  }
  li[data-done="true"] + li[data-done="true"]::before {
    border-top-style: solid;
    border-color: var(--issue);
  }
  i {
    position: relative;
    z-index: 1;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: 1px solid ${({ theme }) => theme.colors.gray8};
    background: ${({ theme }) => theme.surfaces.pageColor};
  }
  [data-done="true"] i {
    background: var(--issue);
    border-color: var(--issue);
  }
  [data-current="true"] {
    color: var(--issue);
  }
  [data-current="true"] i {
    box-shadow: 0 0 0 3px ${({ theme }) => theme.surfaces.hairline};
  }
  time {
    min-height: 16px;
    font: 12px/16px ${({ theme }) => theme.variables.monoFont};
    color: ${({ theme }) => theme.colors.gray10};
  }
  &[data-variant="compact"] {
    min-width: 100px;
    gap: 0;
  }
  &[data-variant="dots"] {
    min-width: 64px;
    max-width: 120px;
  }
`
