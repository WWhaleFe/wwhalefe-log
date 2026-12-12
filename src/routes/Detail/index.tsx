import useMermaidEffect from "./hooks/useMermaidEffect"
import PostDetail from "./PostDetail"
import PageDetail from "./PageDetail"
import styled from "@emotion/styled"
import usePostQuery from "src/hooks/usePostQuery"
import BlogLayout from "src/layouts/BlogLayout"
import TableOfContents from "./PostDetail/TableOfContents"
import FloatingPostNav from "./PostDetail/FloatingPostNav"

type Props = {}

const Detail: React.FC<Props> = () => {
  const data = usePostQuery()
  useMermaidEffect()

  if (!data) return null
  return (
    <StyledWrapper data-type={data.type}>
      {data.type[0] === "Page" && <PageDetail />}
      {data.type[0] !== "Page" && (
        <BlogLayout
          showMobilePostLists
          compactProfile
          belowProfile={<TableOfContents />}
        >
          <PostDetail />
        </BlogLayout>
      )}
      {data.type[0] === "Post" && <FloatingPostNav data={data} />}
    </StyledWrapper>
  )
}

export default Detail

const StyledWrapper = styled.div`
  &[data-type="Page"] {
    padding: 2rem 0;
  }
  &[data-type="Post"] {
    padding-bottom: 5rem;
  }
  /** Reference: https://github.com/chriskempson/tomorrow-theme **/
  code[class*="language-mermaid"],
  pre[class*="language-mermaid"] {
    background-color: ${({ theme }) => theme.colors.gray5};
  }

  /* 그려진 Mermaid 도식: 오른쪽 위 "코드 보기"로 원문을 펼친다 */
  pre.mermaid-figure {
    position: relative;
    white-space: normal;

    .mermaid-canvas {
      overflow-x: auto;
      cursor: zoom-in;
    }

    /* Mermaid 는 글자 높이를 기본 줄 간격으로 재서 상자를 만든다.
       본문 줄 간격(1.5)을 물려받으면 둘째 줄이 상자 밖으로 밀려 잘린다 */
    .mermaid-canvas foreignObject,
    .mermaid-canvas foreignObject div,
    .mermaid-canvas foreignObject span {
      line-height: normal;
    }

    .mermaid-code-toggle,
    .mermaid-code-copy {
      height: 28px;
      padding: 0 10px;
      border-radius: 8px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      line-height: 26px;
      color: ${({ theme }) => theme.colors.gray11};
      ${({ theme }) => theme.surfaces.claySoft}
      cursor: pointer;
      transition: color 150ms ${({ theme }) => theme.variables.easing};

      :hover {
        color: ${({ theme }) => theme.colors.gray12};
      }

      :focus-visible {
        outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
      }
    }

    .mermaid-code-toggle {
      position: absolute;
      top: 8px;
      right: 8px;
      z-index: 1;
    }

    .mermaid-code {
      margin-top: 12px;
      padding: 12px 16px;
      border-radius: 10px;
      border: 1px solid ${({ theme }) => theme.surfaces.hairline};
      background-color: ${({ theme }) => theme.colors.gray3};

      &[hidden] {
        display: none;
      }

      .mermaid-code-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
        font-family: ${({ theme }) => theme.variables.monoFont};
        font-size: 12px;
        color: ${({ theme }) => theme.colors.gray10};
      }

      code {
        display: block;
        overflow-x: auto;
        font-family: ${({ theme }) => theme.variables.monoFont};
        font-size: 13px;
        line-height: 20px;
        white-space: pre;
        color: ${({ theme }) => theme.colors.gray12};
        background: none;
      }
    }
  }
`
