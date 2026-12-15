import { ReactNode, useEffect, useId, useRef } from "react"
import { FiX } from "react-icons/fi"

let openDialogs = 0
let savedOverflow = ""

export default function IssueSheet({
  open,
  title,
  onClose,
  children,
  range = false,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  range?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  useEffect(() => {
    if (!open) return
    const element = dialog.current!
    const focus = document.activeElement as HTMLElement | null
    if (!openDialogs) savedOverflow = document.body.style.overflow
    openDialogs += 1
    document.body.style.overflow = "hidden"
    element.showModal()
    return () => {
      element.close()
      openDialogs -= 1
      if (!openDialogs) document.body.style.overflow = savedOverflow
      if (focus?.isConnected) focus.focus({ preventScroll: true })
    }
  }, [open])
  return (
    <dialog
      ref={dialog}
      className={`issue-dialog ${range ? "range-dialog" : "issue-sheet"}`}
      aria-labelledby={heading}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return
        const rect = event.currentTarget.getBoundingClientRect()
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          onClose()
      }}
    >
      {range ? (
        <header className="dialog-heading">
          <h2 id={heading}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="닫기">
            <FiX aria-hidden />
          </button>
        </header>
      ) : (
        <h2 id={heading} className="grab">
          {title}
        </h2>
      )}
      {open && children}
      {!range && (
        <button type="button" className="sheet-close" onClick={onClose}>
          닫기
        </button>
      )}
    </dialog>
  )
}
