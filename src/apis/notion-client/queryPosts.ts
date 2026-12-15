import { CONFIG } from "site.config"

import { customMapImageUrl } from "src/libs/utils/notion/customMapImageUrl"
import { TPost, TPosts } from "src/types"
import { getFileUrl, getImageApiUrl, notionRequest } from "./notionApi"

const plainText = (prop: any): string =>
  (prop?.title ?? prop?.rich_text ?? [])
    .map((item: any) => item.plain_text)
    .join("")

const selectName = (prop: any): string[] | undefined =>
  prop?.select?.name ? [prop.select.name] : undefined

const toPost = (page: any, issue = false): TPost => {
  const props = page.properties
  const post: any = {
    id: page.id,
    title: plainText(props.title),
    slug: plainText(props.slug),
    summary: plainText(props.summary),
    createdTime: new Date(page.created_time).toString(),
    updatedTime: page.last_edited_time,
    fullWidth: false,
  }

  const startDate = props.date?.date?.start
  if (startDate) post.date = { start_date: startDate }

  const status = selectName(props.status)
  if (status) post.status = status
  const type = selectName(props.type)
  if (type) post.type = type
  const category = selectName(props.category)
  if (category) post.category = category

  const tags = (props.tags?.multi_select ?? []).map((tag: any) => tag.name)
  if (tags.length) post.tags = tags

  const people = props.author?.people ?? []
  if (people.length) {
    post.author = people.map((user: any) => ({
      id: user.id,
      name: user.name || CONFIG.profile.name,
      profile_photo: user.avatar_url || null,
    }))
  }

  const thumbnail = props.thumbnail?.files?.[0]
  const thumbnailUrl = getFileUrl(thumbnail)
  if (thumbnailUrl) {
    post.thumbnail =
      thumbnail.type === "file"
        ? getImageApiUrl("page", page)
        : customMapImageUrl(thumbnailUrl, {
            id: page.id,
            parent_table: "block",
          } as any)
  }

  if (issue) {
    post.issue = {
      source: props.출처?.select?.name || "MS",
      state: props["진행 상태"]?.select?.name || "진행 중",
      severity: props.심각도?.select?.name || "높음",
      kind: props.구분?.select?.name || "이슈",
      products: (props.제품?.multi_select ?? []).map((item: any) => item.name),
      key: plainText(props["이슈 키"]),
      relatedIds: (props["관련 글"]?.relation ?? []).map(
        (item: any) => item.id
      ),
      linkedIds: (props["관련 이슈"]?.relation ?? []).map(
        (item: any) => item.id
      ),
      linkedReason: plainText(props["관련 이유"]),
      ...(props.발생일?.date?.start
        ? { occurredAt: props.발생일.date.start }
        : {}),
      ...(props.해결일?.date?.start
        ? { resolvedAt: props.해결일.date.start }
        : {}),
    }
  }
  return post
}

const PAGES_CACHE_MS = 30 * 1000
const pagesCache = new Map<string, { pages: Promise<any[]>; expires: number }>()

// 빌드와 썸네일 수십 장이 같은 목록을 한꺼번에 부르면 Notion 요청 한도에 걸려 잠깐 같이 쓴다
export const queryPublicPages = (dataSourceId: string): Promise<any[]> => {
  const cached = pagesCache.get(dataSourceId)
  if (cached && cached.expires > Date.now()) return cached.pages
  const pages = fetchPublicPages(dataSourceId)
  pagesCache.set(dataSourceId, { pages, expires: Date.now() + PAGES_CACHE_MS })
  pages.catch(() => pagesCache.delete(dataSourceId))
  return pages
}

const fetchPublicPages = async (dataSourceId: string) => {
  const pages: any[] = []
  let cursor: string | undefined

  do {
    const res: any = await notionRequest(`data_sources/${dataSourceId}/query`, {
      page_size: 100,
      start_cursor: cursor,
      // Private 글은 사이트로 아예 가져오지 않는다
      filter: {
        or: [
          { property: "status", select: { equals: "Public" } },
          { property: "status", select: { equals: "PublicOnDetail" } },
        ],
      },
    })
    pages.push(...res.results)
    cursor = res.has_more ? res.next_cursor : undefined
  } while (cursor)

  return pages
}

export const queryPosts = async (
  dataSourceId: string,
  issue = false
): Promise<TPosts> =>
  (await queryPublicPages(dataSourceId))
    .map((page) => toPost(page, issue))
    .sort((a, b) => {
      const dateA = new Date(a.date?.start_date || a.createdTime).getTime()
      const dateB = new Date(b.date?.start_date || b.createdTime).getTime()
      return dateB - dateA
    })
