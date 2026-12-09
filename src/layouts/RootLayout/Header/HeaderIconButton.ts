import styled from "@emotion/styled"

const HeaderIconButton = styled.button`
  display: flex;
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  justify-content: center;
  align-items: center;
  border-radius: 9999px;
  font-size: 1rem;
  line-height: 1;
  color: ${({ theme }) => theme.colors.gray12};
  ${({ theme }) => theme.surfaces.claySoft}
  cursor: pointer;

  /* 아주 좁은 화면(320px 대)에서 헤더 판을 넘지 않게 조금 줄인다 */
  @media (max-width: 340px) {
    width: 1.75rem;
    height: 1.75rem;
  }

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.surfaces.focusRing};
  }

  svg {
    display: block;
  }
`

export default HeaderIconButton
