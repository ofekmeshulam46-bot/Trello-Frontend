import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate, useParams } from "react-router-dom"
import { saveBoard, saveTask, addActivity } from "../store/actions/board.actions.js"
import { makeId } from "../services/util.service.js"
import { TaskDescription } from "../cmps/task/TaskDescription.jsx"
import { TaskDates } from "../cmps/task/TaskDates.jsx"
import { TaskLabels } from "../cmps/task/TaskLabels.jsx"
import { TaskMembers } from "../cmps/task/TaskMembers.jsx"
import { TaskHeader } from "../cmps/task/TaskHeader.jsx"
import { TaskAddMenu } from "../cmps/task/TaskAddMenu.jsx"
import { TaskChecklists } from "../cmps/task/TaskChecklists.jsx"
import { TaskActivity } from "../cmps/task/TaskActivity.jsx"
import {
    AttachmentIcon,
    CircleIcon,
    CustomFieldsIcon,
    PriorityIcon,
} from "../assets/icons/task-icons.jsx"

export function TaskDetails() {
    const [title, setTitle] = useState('')
    const [saveError, setSaveError] = useState('')

    const navigate = useNavigate()
    const { boardId, taskId } = useParams()
    const board = useSelector(storeState => storeState.boardModule.board)
    const loggedInUser = useSelector(storeState => storeState.userModule.user)

    const group = board?.groups.find(group =>
        group.tasks.some(task => task.id === taskId)
    )
    const task = group?.tasks.find(task => task.id === taskId)
    const hasTaskDates = Boolean(task?.dueDate || task?.startDate)

    const activities = (board?.activities || []).filter(activity => activity.task?.id === taskId)

    const comments = task?.comments || []
    const checklists = task?.checklists || []

    useEffect(() => {
        setTitle(task?.title || '')
    }, [task?.title])

    useEffect(() => {
        function onKeyDown(ev) {
            if (ev.key !== 'Escape') return
            navigate(`/board/${boardId}`)
        }

        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [boardId, navigate])

    function onClose() {
        navigate(`/board/${boardId}`)
    }

    async function onSaveFields(fields) {
        if (!task || !group) return false
        setSaveError('')
        try {
            await saveTask(boardId, group.id, task.id, fields)
            return true
        } catch (err) {
            console.error('Unable to save task details', err)
            setSaveError('Unable to save your changes. Please try again.')
            return false
        }
    }

    async function onSaveField(field, value) {
        return onSaveFields({ [field]: value })
    }

    async function onCreateLabel(labelData) {
        if (!board || !task || !group) return false
        const label = { ...labelData, id: makeId() }
        const updatedBoard = {
            ...board,
            labels: [...(board.labels || []), label],
            groups: board.groups.map(boardGroup => boardGroup.id !== group.id
                ? boardGroup
                : {
                    ...boardGroup,
                    tasks: boardGroup.tasks.map(boardTask => boardTask.id !== task.id
                        ? boardTask
                        : {
                            ...boardTask,
                            labelIds: [...(boardTask.labelIds || []), label.id],
                        })
                })
        }

        setSaveError('')
        try {
            await saveBoard(updatedBoard)
            return true
        } catch (err) {
            console.error('Unable to create task label', err)
            setSaveError('Unable to create label. Please try again.')
            return false
        }
    }

    async function onAddComment(commentText) {
        const text = commentText.trim()
        if (!text) return false
        const activity = {
            id: makeId(),
            txt: text,
            createdAt: Date.now(),
            byMember: loggedInUser,
            group: { id: group.id, title: group.title },
            task: { id: task.id, title: task.title }
        }

        try {
            await addActivity(boardId, activity)
            setSaveError('')
            return true
        } catch (err) {
            console.error('Unable to add task comment', err)
            setSaveError('Unable to post your comment. Please try again.')
            return false
        }
    }

    const activityItems = [
        ...comments.map(item => ({ ...item, txt: item.title })),
        ...activities
    ].sort((a, b) => b.createdAt - a.createdAt)

    if (!task) return null

    return (
        <div
            className="modal-backdrop"
            onMouseDown={ev => {
                if (ev.target === ev.currentTarget) onClose()
            }}
        >
            <div className="modal-dialog" role="dialog" aria-modal="true" aria-label="Task details">
                <div className="modal-header">
                    <TaskHeader
                        task={task}
                        group={group}
                        onClose={onClose}
                        onRemoveCover={() => onSaveField('style', {
                            ...(task.style || {}),
                            backgroundImage: '',
                        })}
                    />
                </div>

                <div className="modal-body">
                    <main className="modal-main-column">
                        <div className="modal-main-header">
                            <div className="modal-title-row">
                                <span className="modal-title-complete" aria-hidden="true">{CircleIcon}</span>
                                <input
                                    className="modal-task-title"
                                    aria-label="Task title"
                                    type="text"
                                    value={title}
                                    onChange={ev => setTitle(ev.target.value)}
                                    onBlur={() => {
                                        if (title !== task.title) onSaveField('title', title)
                                    }}
                                    onKeyDown={ev => {
                                        if (ev.key === 'Enter') ev.currentTarget.blur()
                                    }}
                                />
                            </div>
                        </div>

                        <TaskChecklists
                            checklists={checklists}
                            onSave={updatedChecklists => onSaveField('checklists', updatedChecklists)}
                        >
                            {({ action, sections }) => (
                                <div className="modal-main-content">
                                    <div className="modal-action-pills" role="group" aria-label="Task actions">
                                        <TaskAddMenu />
                                        {!hasTaskDates && (
                                            <TaskDates
                                                compact
                                                dueDate={task.dueDate || ''}
                                                startDate={task.startDate || ''}
                                                dueTime={task.dueTime || ''}
                                                recurring={task.recurring || 'never'}
                                                reminder={task.reminder || '1d'}
                                                onChange={onSaveFields}
                                            />
                                        )}
                                        {action}
                                        <button
                                            className="task-toolbar-button"
                                            type="button"
                                            aria-label="Attachment"
                                            title="Attachment"
                                        >
                                            <span aria-hidden="true">{AttachmentIcon}</span>
                                            Attachment
                                        </button>
                                    </div>

                                    <div className="modal-task-fields">
                                        <TaskMembers
                                            members={board?.members || []}
                                            memberIds={task.memberIds || []}
                                            onChange={memberIds => onSaveField('memberIds', memberIds)}
                                        />
                                        <TaskLabels
                                            labels={board?.labels || []}
                                            labelIds={task.labelIds || []}
                                            onChange={labelIds => onSaveField('labelIds', labelIds)}
                                            onCreateLabel={onCreateLabel}
                                        />
                                        {hasTaskDates && (
                                            <TaskDates
                                                dueDate={task.dueDate || ''}
                                                startDate={task.startDate || ''}
                                                dueTime={task.dueTime || ''}
                                                recurring={task.recurring || 'never'}
                                                reminder={task.reminder || '1d'}
                                                onChange={onSaveFields}
                                            />
                                        )}
                                    </div>

                                    <TaskDescription
                                        savedDescription={task.description || ''}
                                        onSaveDescription={description => onSaveField('description', description)}
                                    />

                                    <section className="modal-section custom-fields-section">
                                        <div className="section-header">
                                            <h2><span aria-hidden="true">{CustomFieldsIcon}</span>Custom Fields</h2>
                                        </div>
                                        <label className="modal-priority-label" htmlFor="task-priority">
                                            <span aria-hidden="true">{PriorityIcon}</span>
                                            Priority
                                        </label>
                                        <select
                                            className="modal-priority-select"
                                            id="task-priority"
                                            value={task.priority || ''}
                                            onChange={ev => onSaveField('priority', ev.target.value)}
                                        >
                                            <option value="">Select...</option>
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="high">High</option>
                                            <option value="critical">Critical</option>
                                        </select>
                                    </section>

                                    {sections}
                                </div>
                            )}
                        </TaskChecklists>
                    </main>

                    <aside className="modal-sidebar-column">
                        <TaskActivity
                            activityItems={activityItems}
                            onAddComment={onAddComment}
                            saveError={saveError}
                        />
                    </aside>
                </div>
            </div>

            <div className="modal-floating-dock" aria-hidden="true" />
        </div>
    )
}