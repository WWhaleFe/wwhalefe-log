import { NextApiRequest, NextApiResponse } from "next"
import { CONFIG } from "site.config"
import { getFileUrl, notionRequest } from "src/apis/notion-client/notionApi"
import { queryPublicPages } from "src/apis/notion-client/queryPosts"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
// Vercel 함수 응답은 4.5MB 까지라 큰 이미지는 서명 주소로 보낸다
const MAX_BODY = 4 * 1024 * 1024

const findPublicPage = async (id: string) => {
  const { dataSourceId, issuesDataSourceId } = CONFIG.notionConfig
  const lists = await Promise.all(
    [dataSourceId, issuesDataSourceId].map(queryPublicPages)
  )
  return lists.flat().find((page) => page.id === id)
}

const findPageId = async (block: any): Promise<string | null> => {
  let parent = block.parent
  for (let depth = 0; depth < 10 && parent?.type === "block_id"; depth++)
    parent = (await notionRequest(`blocks/${parent.block_id}`)).parent
  return parent?.type === "page_id" ? parent.page_id : null
}

// 공개 글(두 DB 의 Public·PublicOnDetail)의 썸네일과 본문 이미지만 내보낸다
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  res.setHeader("Cache-Control", "no-store")
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD")
    return res.status(405).end()
  }
  const { page: pageId, block: blockId } = req.query
  const id = pageId ?? blockId
  if (typeof id !== "string" || !UUID.test(id)) return res.status(404).end()

  try {
    const block = pageId ? null : await notionRequest(`blocks/${id}`)
    if (block && block.type !== "image") return res.status(404).end()
    const ownerId = block ? await findPageId(block) : id
    const page = ownerId && (await findPublicPage(ownerId))
    if (!page) return res.status(404).end()

    const file = block ? block.image : page.properties.thumbnail?.files?.[0]
    // 외부 주소는 중계하지 않는다(임의 서버를 조회하는 통로가 된다)
    if (file?.type !== "file") return res.status(404).end()
    const url = getFileUrl(file)!
    const upstream = await fetch(url)
    const type = upstream.headers.get("content-type") ?? ""
    if (!upstream.ok || !type.startsWith("image/") || type.includes("svg"))
      return res.status(404).end()

    if (Number(upstream.headers.get("content-length")) > MAX_BODY) {
      res.setHeader("Cache-Control", "public, max-age=600, s-maxage=600")
      return res.redirect(302, url)
    }
    res.setHeader("X-Content-Type-Options", "nosniff")
    res.setHeader("Content-Type", type)
    // 비공개로 돌린 글의 이미지가 오래 남지 않게 하루만 둔다
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400")
    return res.status(200).send(Buffer.from(await upstream.arrayBuffer()))
  } catch {
    return res.status(404).end()
  }
}
