import { ParsedUrlQuery } from "querystring"

type TagFilter = {
  include: string[]
  exclude: string[]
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
})

export const nextTagState = (
  filter: TagFilter,
  tag: string,
  action: "cycle" | "exclude"
): TagFilter => {
  const include = filter.include.filter((value) => value !== tag)
  const exclude = filter.exclude.filter((value) => value !== tag)

  if (filter.exclude.includes(tag)) return { include, exclude }
  if (action === "exclude" || filter.include.includes(tag)) {
    return { include, exclude: [...exclude, tag] }
  }
  return { include: [...include, tag], exclude }
}

// 빈 값이 주소에 "tag=" 처럼 남지 않게 고른 것이 없으면 키를 아예 뺀다
export const tagFilterQuery = (
  query: ParsedUrlQuery,
  filter: TagFilter
): ParsedUrlQuery => {
  const { tag, exclude, ...rest } = query
  return {
    ...rest,
    ...(filter.include.length && { tag: filter.include }),
    ...(filter.exclude.length && { exclude: filter.exclude }),
  }
}

export const matchTagFilter = (
  postTags: string[] | undefined,
  filter: TagFilter
): boolean =>
  (!filter.include.length ||
    filter.include.some((tag) => postTags?.includes(tag))) &&
  !filter.exclude.some((tag) => postTags?.includes(tag))
