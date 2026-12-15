import { ParsedUrlQuery } from "querystring"

export type TagFilter = {
  include: string[]
  exclude: string[]
  mode: "and" | "or"
}

const readTags = (value: string | string[] | undefined): string[] =>
  Array.from(
    new Set(
      (typeof value === "string" ? [value] : value || []).filter(
        (tag) => tag.trim() !== "" && tag !== "All"
      )
    )
  )

export const readTagFilter = (query: ParsedUrlQuery): TagFilter => ({
  include: readTags(query.tag),
  exclude: readTags(query.exclude),
  mode: query.mode === "and" ? "and" : "or",
})

export const nextTagState = (
  filter: TagFilter,
  tag: string,
  action: "cycle" | "exclude"
): TagFilter => {
  const include = filter.include.filter((value) => value !== tag)
  const exclude = filter.exclude.filter((value) => value !== tag)

  if (filter.exclude.includes(tag)) return { ...filter, include, exclude }
  if (action === "exclude" || filter.include.includes(tag)) {
    return { ...filter, include, exclude: [...exclude, tag] }
  }
  return { ...filter, include: [...include, tag], exclude }
}

// 빈 값이 주소에 "tag=" 처럼 남지 않게 고른 것이 없으면 키를 아예 뺀다
export const tagFilterQuery = (
  query: ParsedUrlQuery,
  filter: TagFilter
): ParsedUrlQuery => {
  const { tag, exclude, mode, ...rest } = query
  return {
    ...rest,
    ...(filter.include.length && { tag: filter.include }),
    ...(filter.exclude.length && { exclude: filter.exclude }),
    ...(filter.mode === "and" && { mode: "and" }),
  }
}

export const matchTagFilter = (
  postTags: string[] | undefined,
  filter: TagFilter
): boolean =>
  (!filter.include.length ||
    (filter.mode === "and"
      ? filter.include.every((tag) => postTags?.includes(tag))
      : filter.include.some((tag) => postTags?.includes(tag)))) &&
  !filter.exclude.some((tag) => postTags?.includes(tag))
