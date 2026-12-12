import Tooltip from "src/components/Tooltip"
import React from "react"
import { MdDarkMode, MdLightMode } from "react-icons/md"
import useScheme from "src/hooks/useScheme"
import HeaderIconButton from "./HeaderIconButton"

type Props = {}

const ThemeToggle: React.FC<Props> = () => {
  const [scheme, setScheme] = useScheme()
  const nextLabel =
    scheme === "light" ? "다크 모드로 바꾸기" : "라이트 모드로 바꾸기"

  const handleClick = () => {
    setScheme(scheme === "light" ? "dark" : "light")
  }

  return (
    <Tooltip content={nextLabel}>
      <HeaderIconButton
        type="button"
        aria-label={nextLabel}
        onClick={handleClick}
      >
        {scheme === "light" ? <MdLightMode /> : <MdDarkMode />}
      </HeaderIconButton>
    </Tooltip>
  )
}

export default ThemeToggle
