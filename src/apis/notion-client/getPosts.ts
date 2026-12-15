import { CONFIG } from "site.config"
import { TPosts } from "src/types"
import { queryPosts } from "./queryPosts"

export const getIssues = () =>
  queryPosts(CONFIG.notionConfig.issuesDataSourceId, true)

export const getPosts = async (issues = getIssues()): Promise<TPosts> => {
  const [blog, issuePosts] = await Promise.all([
    queryPosts(CONFIG.notionConfig.dataSourceId),
    issues,
  ])
  const issueSlugs = new Set(issuePosts.map((post) => post.slug))
  return blog.filter((post) => !issueSlugs.has(post.slug))
}

export const getAllPosts = async (): Promise<TPosts> => {
  const issues = getIssues()
  const [posts, issuePosts] = await Promise.all([getPosts(issues), issues])
  return [...issuePosts, ...posts]
}
