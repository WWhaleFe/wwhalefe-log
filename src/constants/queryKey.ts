export const queryKey = {
  scheme: () => ["scheme"],
  postView: () => ["postView"],
  issues: () => ["issues"],
  openIssueCount: () => ["openIssueCount"],
  issueView: () => ["issueView"],
  posts: () => ["posts"],
  tags: () => ["tags"],
  categories: () => ["categories"],
  post: (slug: string) => ["post", slug],
}
