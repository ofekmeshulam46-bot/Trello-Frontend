
import { useCallback, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { useSelector } from 'react-redux'
import PropTypes from "prop-types"

import { DescriptionIcon } from "../assets/icons/BoardDetails/board-details-icons.jsx"
import { ChecklistIcon, ClockIcon, CommentIcon, AttachmentIcon } from "../assets/icons/task-icons.jsx"
import { TaskQuickEdit } from "./TaskQuickEdit.jsx"

import { UserAvatar } from './UserAvatar.jsx'
import { getLabelTextColor } from '../services/board/board.colors.js'
import { parseDate, getDateStatus, formatButtonDate } from '../services/board/board.dates.js'


export function TaskPreview({ task, labels = [], boardId, groupId }) {
  const [isQuickEditOpen, setIsQuickEditOpen] = useState(false)
  const taskCardRef = useRef(null)
  const editButtonRef = useRef(null)
  const onCloseQuickEdit = useCallback(() => setIsQuickEditOpen(false), [])
  const taskLabels = labels.filter((label) => task.labelIds?.includes(label.id))
  const board = useSelector(state => state.boardModule.board)

  const taskMembers = (board?.members || []).filter(
    member => task.memberIds?.includes(member._id)
  )

  const checklistItems = (task.checklists || []).flatMap(
    (checklist) => checklist.todos || [],
  )

  const completedItems = checklistItems.filter((item) => item.isDone).length

  const dueDate = parseDate(task.dueDate)
  const hasValidDueDate = Boolean(dueDate)
  const dateStatus = getDateStatus(task.dueDate, task.dueTime, task.isDone)

  // console.log(task.title, task.priority)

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
              style={label.color ? {
                backgroundColor: label.color,
                color: getLabelTextColor(label.color)
              } : undefined}
            >
              {label.title}
            </span>
          ))}
        </div>
      )}

      <h3>{task.title}</h3>



      {(task.priority || task.description || hasValidDueDate ||
        task.comments?.length > 0 ||
        task.attachments?.length > 0 ||
        checklistItems.length > 0 ||
        taskMembers.length > 0) && (
          <footer className="task-meta">

            {hasValidDueDate && (
              <span className={`task-due-date task-date-status ${dateStatus}`}>
                {ClockIcon}
                {formatButtonDate(task.dueDate)}
              </span>
            )}


            {task.description && (
              <span title="Description">
                {DescriptionIcon}
              </span>
            )}


            {task.comments?.length > 0 && (
              <span>{CommentIcon}{task.comments.length}</span>
            )}

            {task.attachments?.length > 0 && (
              <span title="Attachments">
                {AttachmentIcon}
                {task.attachments.length}
              </span>
            )}

            {checklistItems.length > 0 && (
              <span>
                {ChecklistIcon}{completedItems}/{checklistItems.length}
              </span>
            )}
            {task.priority && (
              <div className="task-priority-row">
                <span className={`task-priority-badge ${task.priority}`}>
                  Priority: {task.priority}
                </span>
              </div>
            )}

            {taskMembers.length > 0 && (
              <div className="task-preview-members">
                {taskMembers.map(member => (
                  <UserAvatar
                    key={member._id}
                    user={member}
                    size={26}
                  />
                ))}
              </div>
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
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M11.586.854a2 2 0 0 1 2.828 0l.732.732a2 2 0 0 1 0 2.828L10.01 9.551a2 2 0 0 1-.864.51l-3.189.91a.75.75 0 0 1-.927-.927l.91-3.189a2 2 0 0 1 .51-.864zm1.768 1.06a.5.5 0 0 0-.708 0l-.585.586L13.5 3.94l.586-.586a.5.5 0 0 0 0-.708zM12.439 5 11 3.56 7.51 7.052a.5.5 0 0 0-.128.216l-.54 1.891 1.89-.54a.5.5 0 0 0 .217-.127zM3 2.501a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5V10H15v3.001a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2h3v1.5z"
            clipRule="evenodd"
          />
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
