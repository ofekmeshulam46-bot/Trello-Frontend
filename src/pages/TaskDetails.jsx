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
import {
    AttachmentIcon,
    CircleIcon,
    ChecklistIcon,
    ChevronDownIcon,
    ChevronRightIcon,
    CommentIcon,
    CustomFieldsIcon,
    PriorityIcon,
} from "../assets/icons/task-icons.jsx"

export function TaskDetails() {
    const [title, setTitle] = useState('')
    const [comment, setComment] = useState('')
    const [saveError, setSaveError] = useState('')
    const [showCheckedItems, setShowCheckedItems] = useState(false)
    const [isChecklistExpanded, setIsChecklistExpanded] = useState(true)
    const [activeChecklistId, setActiveChecklistId] = useState('')
    const [newChecklistItemTitle, setNewChecklistItemTitle] = useState('')

    const navigate = useNavigate()
    const { boardId, taskId } = useParams()
    const board = useSelector(storeState => storeState.boardModule.board)
    const loggedInUser = useSelector(storeState => storeState.userModule.user)

    const group = board?.groups.find(group =>
        group.tasks.some(task => task.id === taskId)
    )
    const task = group?.tasks.find(task => task.id === taskId)

    const activities = (board?.activities || []).filter(activity => activity.task?.id === taskId)

    const comments = task?.comments || []
    const checklists = task?.checklists || []
    const checklistItems = checklists.flatMap(checklist => checklist.todos || [])
    const checkedChecklistItems = checklistItems.filter(item => item.isDone).length

    useEffect(() => {
        setTitle(task?.title || '')
    }, [task?.title])

    useEffect(() => {
        function onKeyDown(ev) {
            if (ev.key === 'Escape') navigate(`/board/${boardId}`)
        }

        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [boardId, navigate])

    function onClose() {
        navigate(`/board/${boardId}`)
    }

    async function onSaveField(field, value) {
        if (!task || !group) return false
        setSaveError('')
        try {
            await saveTask(boardId, group.id, task.id, { [field]: value })
            return true
        } catch (err) {
            console.error('Unable to save task details', err)
            setSaveError('Unable to save your changes. Please try again.')
            return false
        }
    }

    async function onToggleChecklistItem(checklistId, todoId, isDone) {
        const updatedChecklists = checklists.map(checklist => checklist.id !== checklistId
            ? checklist
            : {
                ...checklist,
                todos: (checklist.todos || []).map(todo => todo.id === todoId
                    ? { ...todo, isDone }
                    : todo)
            })

        await onSaveField('checklists', updatedChecklists)
    }

    async function onOpenChecklist() {
        if (!checklists.length) {
            const wasSaved = await onSaveField('checklists', [
                { id: makeId(), title: 'Checklist', todos: [] }
            ])
            if (!wasSaved) return

            requestAnimationFrame(() => {
                document.getElementById('task-checklist')?.scrollIntoView({ behavior: 'smooth' })
            })
            return
        }

        document.getElementById('task-checklist')?.scrollIntoView({ behavior: 'smooth' })
    }

    async function onAddChecklistItem(ev, checklist) {
        ev.preventDefault()
        const itemTitle = newChecklistItemTitle.trim()
        if (!itemTitle) return

        const input = ev.currentTarget.querySelector('input')
        const updatedChecklists = checklists.map(currentChecklist =>
            currentChecklist.id !== checklist.id
                ? currentChecklist
                : {
                    ...currentChecklist,
                    todos: [
                        ...(currentChecklist.todos || []),
                        { id: makeId(), title: itemTitle, isDone: false }
                    ]
                }
        )

        const wasSaved = await onSaveField('checklists', updatedChecklists)
        if (wasSaved) {
            setNewChecklistItemTitle('')
            requestAnimationFrame(() => input?.focus())
        }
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

    async function onAddComment(ev) {
        ev.preventDefault()
        const text = comment.trim()
        if (!text) return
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
            setComment('')
            setSaveError('')
        } catch (err) {
            console.error('Unable to add task comment', err)
            setSaveError('Unable to post your comment. Please try again.')
        }
    }

    const activityItems = [
        ...comments.map(item => ({ ...item, txt: item.title })),
        ...activities
    ].sort((a, b) => b.createdAt - a.createdAt)

    function formatDate(date) {
        if (!date) return ''
        const parsedDate = new Date(date)
        return Number.isNaN(parsedDate.getTime())
            ? ''
            : parsedDate.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
    }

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

                        <div className="modal-main-content">
                            <div className="modal-action-pills" role="group" aria-label="Task actions">
                                <TaskAddMenu />
                                <TaskDates
                                    compact
                                    dueDate={task.dueDate || ''}
                                    onChange={dueDate => onSaveField('dueDate', dueDate)}
                                />
                                <button
                                    className="task-toolbar-button modal-action-button"
                                    type="button"
                                    onClick={onOpenChecklist}
                                >
                                    <span aria-hidden="true">{ChecklistIcon}</span>
                                    Checklist
                                </button>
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

                            {checklists.length > 0 && (
                                <section className="modal-section task-checklist-section" id="task-checklist">
                                    <div className="section-header">
                                        <h2>
                                            <button
                                                className="task-checklist-heading-toggle"
                                                type="button"
                                                aria-label={isChecklistExpanded ? 'Collapse checklist' : 'Expand checklist'}
                                                aria-expanded={isChecklistExpanded}
                                                onClick={() => setIsChecklistExpanded(expanded => !expanded)}
                                            >
                                                {isChecklistExpanded ? (
                                                    <>
                                                        <span className="task-checklist-toggle-default">{ChecklistIcon}</span>
                                                        <span className="task-checklist-toggle-hover">{ChevronDownIcon}</span>
                                                    </>
                                                ) : ChevronRightIcon}
                                            </button>
                                            Checklist
                                        </h2>
                                        {isChecklistExpanded && (
                                            <button
                                                className="task-checklist-toggle"
                                                type="button"
                                                onClick={() => setShowCheckedItems(showing => !showing)}
                                            >
                                                {showCheckedItems ? 'Hide' : 'Show'} checked items ({checkedChecklistItems})
                                            </button>
                                        )}
                                    </div>
                                    <div className="task-checklist-content" hidden={!isChecklistExpanded}>
                                        {checklists.map(checklist => {
                                            const todos = checklist.todos || []
                                            const checkedCount = todos.filter(todo => todo.isDone).length
                                            const progress = todos.length
                                                ? Math.round((checkedCount / todos.length) * 100)
                                                : 0

                                            return (
                                                <div className="task-checklist" key={checklist.id}>
                                                    {checklists.length > 1 && checklist.title && (
                                                        <h3>{checklist.title}</h3>
                                                    )}
                                                    <div className="task-checklist-progress-row">
                                                        <span>{progress}%</span>
                                                        <div
                                                            className="task-checklist-progress-track"
                                                            role="progressbar"
                                                            aria-label={`${checklist.title || 'Checklist'} progress`}
                                                            aria-valuemin="0"
                                                            aria-valuemax="100"
                                                            aria-valuenow={progress}
                                                        >
                                                            <div
                                                                className="task-checklist-progress-fill"
                                                                style={{ width: `${progress}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                    {todos
                                                        .filter(todo => showCheckedItems || !todo.isDone)
                                                        .map(todo => (
                                                            <label className="task-checklist-item" key={todo.id}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={Boolean(todo.isDone)}
                                                                    onChange={ev => onToggleChecklistItem(
                                                                        checklist.id,
                                                                        todo.id,
                                                                        ev.target.checked
                                                                    )}
                                                                />
                                                                <span>{todo.title}</span>
                                                            </label>
                                                        ))}

                                                    {activeChecklistId === checklist.id ? (
                                                        <form
                                                            className="task-add-todo-form"
                                                            onSubmit={ev => onAddChecklistItem(ev, checklist)}
                                                        >
                                                            <input
                                                                type="text"
                                                                aria-label="New checklist item"
                                                                placeholder="Add an item"
                                                                value={newChecklistItemTitle}
                                                                onChange={ev => setNewChecklistItemTitle(ev.target.value)}
                                                                autoFocus
                                                            />
                                                            <button type="submit" disabled={!newChecklistItemTitle.trim()}>
                                                                Add
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveChecklistId('')
                                                                    setNewChecklistItemTitle('')
                                                                }}
                                                            >
                                                                Cancel
                                                            </button>
                                                        </form>
                                                    ) : (
                                                        <button
                                                            className="task-checklist-add-button"
                                                            type="button"
                                                            onClick={() => setActiveChecklistId(checklist.id)}
                                                        >
                                                            Add an item
                                                        </button>
                                                    )}
                                                </div>
                                            )
                                        })}
                                    </div>
                                </section>
                            )}

                        </div>
                    </main>

                    <aside className="modal-sidebar-column">
                        <div className="sidebar-header">
                            <h2><span aria-hidden="true">{CommentIcon}</span>Comments and activity</h2>
                        </div>
                        <form className="comment-input-container" onSubmit={onAddComment}>
                            <textarea
                                aria-label="Write a comment"
                                placeholder="Write a comment..."
                                value={comment}
                                onChange={ev => setComment(ev.target.value)}
                                rows="1"
                            />
                            {comment.trim() && <button type="submit">Save</button>}
                        </form>
                        <div className="activity-feed">
                            {activityItems.map(item => (
                                <article className="task-activity-entry" key={item.id}>
                                    <span className="task-activity-avatar">
                                        {item.byMember?.fullname?.charAt(0).toUpperCase() || '?'}
                                    </span>
                                    <div>
                                        <p>
                                            <strong>{item.byMember?.fullname || 'A member'}</strong> {item.txt}
                                        </p>
                                        <time>{formatDate(item.createdAt)}</time>
                                    </div>
                                </article>
                            ))}
                            {!activityItems.length && (
                                <p className="task-activity-empty">
                                    Activity and comments will appear here.
                                </p>
                            )}
                        </div>
                        {saveError && <p className="task-save-error" role="alert">{saveError}</p>}
                    </aside>
                </div>
            </div>

            <div className="modal-floating-dock" aria-hidden="true" />
        </div>
    )
}