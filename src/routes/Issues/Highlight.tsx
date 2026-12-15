export default function Highlight({
  text = "",
  search = "",
}: {
  text?: string
  search?: string
}) {
  const keyword = search.trim()
  if (!keyword) return <>{text}</>
  const parts = text.split(
    new RegExp(`(${keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi")
  )
  return (
    <>
      {parts.map((part, index) =>
        part.toLocaleLowerCase() === keyword.toLocaleLowerCase() ? (
          <mark className="hl" key={index}>
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  )
}
