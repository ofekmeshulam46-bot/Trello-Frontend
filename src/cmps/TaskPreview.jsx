
import { useState, useRef, useLayoutEffect, useEffect } from "react"
import { Link } from "react-router-dom"
import { createPortal } from "react-dom"
import PropTypes from "prop-types"

import { removeTask, saveTask } from "../store/actions/board.actions.js"
import { DescriptionIcon } from "../assets/icons/BoardDetails/board-details-icons.jsx"

export function TaskPreview({ task, labels = [], boardId, groupId }) {
  const [isQuickEditOpen, setIsQuickEditOpen] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || "")
  const [position, setPosition] = useState({
    cardTop: 0,
    cardLeft: 0,
    cardWidth: 0,
    menuTop: 0,
    menuLeft: 0,
  })
  const [isSaving, setIsSaving] = useState(false)

  const cardRef = useRef(null)
  const titleRef = useRef(null)
  const popoverRef = useRef(null)

  const taskLabels = labels.filter((label) => task.labelIds?.includes(label.id))

  const checklistItems = (task.checklists || []).flatMap(
    (checklist) => checklist.todos || [],
  )

  const completedItems = checklistItems.filter((item) => item.isDone).length

  const dueDate = task.dueDate ? new Date(task.dueDate) : null
  const hasValidDueDate = dueDate && !Number.isNaN(dueDate.getTime())

  async function onDeleteTask(ev) {
    ev.preventDefault()
    ev.stopPropagation()

    try {
      await removeTask(boardId, groupId, task.id)
      onCloseQuickEdit()
    } catch (err) {
      console.error("Failed to delete task:", err)
      alert("Could not delete task")
    }
  }

  function onOpenQuickEdit(ev) {
    ev.preventDefault()
    ev.stopPropagation()

    setTitle(task.title)
    setDescription(task.description || "")
    setIsQuickEditOpen(true)
  }

  function onCloseQuickEdit() {
    setIsQuickEditOpen(false)
  }

  // Position the editor over the original task and the menu
  // against the right edge of its list.
  useLayoutEffect(() => {
    if (!isQuickEditOpen || !cardRef.current) return

    function positionQuickEdit() {
      const cardRect = cardRef.current?.getBoundingClientRect()
      const list = cardRef.current?.closest(".list-preview")

      if (!cardRect || !list) return

      const listRect = list.getBoundingClientRect()

      setPosition({
        cardTop: cardRect.top,
        cardLeft: cardRect.left,
        cardWidth: cardRect.width,
        menuTop: cardRect.top,
        menuLeft: listRect.right,
      })
    }

    positionQuickEdit()

    const resizeObserver = new ResizeObserver(positionQuickEdit)
    resizeObserver.observe(cardRef.current)

    const list = cardRef.current.closest(".list-preview")
    if (list) resizeObserver.observe(list)

    window.addEventListener("resize", positionQuickEdit)
    window.addEventListener("scroll", positionQuickEdit, true)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener("resize", positionQuickEdit)
      window.removeEventListener("scroll", positionQuickEdit, true)
    }
  }, [isQuickEditOpen])

  // Automatically adjust title textarea height
  useLayoutEffect(() => {
    if (!isQuickEditOpen || !titleRef.current) return

    const textarea = titleRef.current
    textarea.style.height = "auto"
    textarea.style.height = `${textarea.scrollHeight}px`
  }, [title, isQuickEditOpen])

  // Focus and select task title
  useEffect(() => {
    if (!isQuickEditOpen) return

    titleRef.current?.focus()
    titleRef.current?.select()
  }, [isQuickEditOpen])

  // Escape closes editor
  useEffect(() => {
    if (!isQuickEditOpen) return

    function onKeyDown(ev) {
      if (ev.key === "Escape") onCloseQuickEdit()
    }

    document.addEventListener("keydown", onKeyDown)

    return () => {
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [isQuickEditOpen])

  // Save changes
  async function onSaveTask(ev) {
    ev.preventDefault()
    ev.stopPropagation()

    const nextTitle = title.trim()
    const nextDescription = description.trim()

    if (!nextTitle || isSaving) return

    try {
      setIsSaving(true)

      await saveTask(boardId, groupId, task.id, {
        title: nextTitle,
        description: nextDescription,
      })

      onCloseQuickEdit()
    } catch (err) {
      console.error("Failed to update task:", err)
      alert("Could not update task")
    } finally {
      setIsSaving(false)
    }
  }

  // Original task card content
  const taskCard = (
    <article
      className={`task-card ${isQuickEditOpen ? "task-card-editing" : ""}`}
    >
      {task.style?.backgroundImage && (
        <div
          className="task-cover"
          style={{
            backgroundImage: `url("${task.style.backgroundImage}")`,
          }}
        />
      )}

      {taskLabels.length > 0 && (
        <div className="task-labels">
          {taskLabels.map((label) => (
            <span
              className="task-label"
              key={label.id}
              style={label.color ? { backgroundColor: label.color } : undefined}
            >
              {label.title}
            </span>
          ))}
        </div>
      )}

      {isQuickEditOpen ? (
        <>
          <textarea
            ref={titleRef}
            className="task-edit-title"
            rows="1"
            aria-label="Task title"
            value={title}
            onChange={(ev) => setTitle(ev.target.value)}
            onKeyDown={(ev) => {
              if (ev.key === "Enter" && !ev.shiftKey) {
                ev.preventDefault()
                onSaveTask(ev)
              }
            }}
          />

          <textarea
            className="task-edit-description"
            aria-label="Task description"
            value={description}
            onChange={(ev) => setDescription(ev.target.value)}
          />
        </>
      ) : (
        <>
          <h3>{task.title}</h3>

          {task.description && (
            <p className="task-description">{DescriptionIcon}</p>
          )}
        </>
      )}

      {(hasValidDueDate ||
        task.comments?.length > 0 ||
        checklistItems.length > 0 ||
        task.byMember) && (
        <footer className="task-meta">
          {hasValidDueDate && (
            <span className="task-due-date">
              ◷ {dueDate.toLocaleDateString()}
            </span>
          )}

          {task.comments?.length > 0 && (
            <span>◉ {task.comments.length}</span>
          )}

          {checklistItems.length > 0 && (
            <span>
              ☑ {completedItems}/{checklistItems.length}
            </span>
          )}

          {task.byMember && (
            <span className="task-member" title={task.byMember.fullname}>
              {task.byMember.fullname?.charAt(0).toUpperCase() || "?"}
            </span>
          )}
        </footer>
      )}
    </article>
  )

  return (
    <>
      <div className="task-preview-wrapper" ref={cardRef}>
        <Link
          className="task-details-link"
          draggable={false}
          to={`/board/${boardId}/task/${task.id}`}
        >
          {taskCard}
        </Link>

        {!isQuickEditOpen && (
          <button
            type="button"
            className="task-edit-icon-btn"
            onClick={onOpenQuickEdit}
            aria-label="Edit card"
            title="Edit card"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
            </svg>
          </button>
        )}
      </div>

      {/* Quick edit portal */}
      {isQuickEditOpen &&
        createPortal(
          <div className="quick-edit-portal">
            <div
              className="quick-edit-backdrop"
              onClick={onCloseQuickEdit}
            />

            {/* Expanded editor over the original card */}
            <div
              className="task-inline-editor quick-edit-editor"
              style={{
                top: `${position.cardTop}px`,
                left: `${position.cardLeft}px`,
                width: `${position.cardWidth}px`,
              }}
              onClick={(ev) => ev.stopPropagation()}
            >
              {taskCard}

              <button
                type="button"
                className="quick-edit-save-btn"
                onClick={onSaveTask}
                disabled={isSaving || !title.trim()}
              >
                {isSaving ? "Saving..." : "Save"}
              </button>
            </div>

            {/* Action menu aligned with list right edge */}
            <div
              ref={popoverRef}
              className="quick-edit-popover"
              style={{
                top: `${position.menuTop}px`,
                left: `${position.menuLeft}px`,
              }}
              onClick={(ev) => ev.stopPropagation()}
            >
              <ul className="quick-edit-action-menu">
                <li>
                  <button type="button" className="quick-edit-action-btn">
                    <span>▣</span>
                    Open card
                  </button>
                </li>

                <li>
                  <button type="button" className="quick-edit-action-btn">
                    <span>◇</span>
                    Edit labels
                  </button>
                </li>

                <li>
                  <button type="button" className="quick-edit-action-btn">
                    <span>♙</span>
                    Change members
                  </button>
                </li>

                <li>
                  <button type="button" className="quick-edit-action-btn">
                    <span>▧</span>
                    Change cover
                  </button>
                </li>

                <li>
                  <button type="button" className="quick-edit-action-btn">
                    <span>◷</span>
                    Edit dates
                  </button>
                </li>

                <li>
                  <button type="button" className="quick-edit-action-btn">
                    <span>→</span>
                    Move
                  </button>
                </li>

                <li>
                  <button type="button" className="quick-edit-action-btn">
                    <span>▢</span>
                    Copy card
                  </button>
                </li>

                <li>
                  <button type="button" className="quick-edit-action-btn">
                    <span>↗</span>
                    Copy link
                  </button>
                </li>

                <li>
                  <button type="button" className="quick-edit-action-btn">
                    <span>▤</span>
                    Mirror
                  </button>
                </li>

                <li>
                  <button
                    type="button"
                    className="quick-edit-action-btn"
                    onClick={onDeleteTask}
                  >
                    <span>▱</span>
                    Archive / Delete
                  </button>
                </li>
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

TaskPreview.propTypes = {
  task: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    labelIds: PropTypes.arrayOf(PropTypes.string),

    checklists: PropTypes.arrayOf(
      PropTypes.shape({
        todos: PropTypes.arrayOf(
          PropTypes.shape({
            isDone: PropTypes.bool,
          }),
        ),
      }),
    ),

    dueDate: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.number,
      PropTypes.instanceOf(Date),
    ]),

    comments: PropTypes.array,
    attachments: PropTypes.array,

    byMember: PropTypes.shape({
      fullname: PropTypes.string,
    }),

    style: PropTypes.shape({
      backgroundImage: PropTypes.string,
    }),
  }).isRequired,

  labels: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string,
      color: PropTypes.string,
    }),
  ),

  boardId: PropTypes.string.isRequired,
  groupId: PropTypes.string.isRequired,
}
