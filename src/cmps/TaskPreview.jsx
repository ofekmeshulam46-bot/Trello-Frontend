
import { useCallback, useRef, useState } from "react"
import { Link } from "react-router-dom"
import PropTypes from "prop-types"

import { DescriptionIcon } from "../assets/icons/BoardDetails/board-details-icons.jsx"
import { TaskQuickEdit } from "./TaskQuickEdit.jsx"

export function TaskPreview({ task, labels = [], boardId, groupId }) {
  const [isQuickEditOpen, setIsQuickEditOpen] = useState(false)
  const taskCardRef = useRef(null)
  const editButtonRef = useRef(null)
  const onCloseQuickEdit = useCallback(() => setIsQuickEditOpen(false), [])
  const taskLabels = labels.filter((label) => task.labelIds?.includes(label.id))

  const checklistItems = (task.checklists || []).flatMap(
    (checklist) => checklist.todos || [],
  )

  const completedItems = checklistItems.filter((item) => item.isDone).length

  const dueDate = task.dueDate ? new Date(task.dueDate) : null
  const hasValidDueDate = dueDate && !Number.isNaN(dueDate.getTime())

  const taskCard = (
    <article className="task-card" ref={taskCardRef}>
      {(task.style?.backgroundImage || task.style?.backgroundColor) && (
        <div
          className={`task-cover${task.style.backgroundImage ? '' : ' is-color'}`}
          style={{
            backgroundColor: task.style.backgroundColor,
            backgroundImage: task.style.backgroundImage
              ? `url("${task.style.backgroundImage}")`
              : undefined,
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

      <h3>{task.title}</h3>

      {task.description && (
        <p className="task-description">{DescriptionIcon}</p>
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
    <div className="task-preview-wrapper">
      <Link
        className="task-details-link"
        draggable={false}
        to={`/board/${boardId}/task/${task.id}`}
      >
        {taskCard}
      </Link>

      <button
        ref={editButtonRef}
        type="button"
        className="task-edit-icon-btn"
        aria-label="Edit card"
        title="Edit card"
        aria-expanded={isQuickEditOpen}
        onClick={() => setIsQuickEditOpen(true)}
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
      {isQuickEditOpen && (
        <TaskQuickEdit
          task={task}
          labels={labels}
          boardId={boardId}
          groupId={groupId}
          cardRef={taskCardRef}
          triggerRef={editButtonRef}
          onClose={onCloseQuickEdit}
        />
      )}
    </div>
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
      backgroundColor: PropTypes.string,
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
