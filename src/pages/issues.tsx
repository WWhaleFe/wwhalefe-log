import { countOpenIssues } from "src/routes/Issues/incidents"
import { GetStaticProps } from "next"
import { dehydrate } from "@tanstack/react-query"
import { CONFIG } from "site.config"
import { getIssues } from "src/apis"
import MetaConfig from "src/components/MetaConfig"
import { queryKey } from "src/constants/queryKey"
import { createPageQueryClient } from "src/libs/react-query"
import { filterPosts } from "src/libs/utils/notion"
import Issues from "src/routes/Issues"
import Head from "next/head"
import { preferenceScript } from "src/routes/Briefing/preferences"

export const getStaticProps: GetStaticProps = async () => {
  const client = createPageQueryClient()
  const issues = filterPosts(await getIssues())
  client.setQueryData(queryKey.issues(), issues)
  client.setQueryData(queryKey.openIssueCount(), countOpenIssues(issues))
  return {
    props: { dehydratedState: dehydrate(client) },
    revalidate: CONFIG.revalidateTime,
  }
}

export default function IssuesPage() {
  return (
    <>
      <Head>
        <script
          id="issue-view-preferences"
          dangerouslySetInnerHTML={{ __html: preferenceScript }}
        />
      </Head>
      <MetaConfig
        title="이슈 알림 - WWhaleFe-log"
        description="MS와 AWS의 진행 중 이슈와 해결 소식을 확인하세요"
        type="website"
        url={`${CONFIG.link}/issues`}
      />
      <Issues />
    </>
  )
}
