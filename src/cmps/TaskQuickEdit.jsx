import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useSelector } from 'react-redux'
import { saveBoard, saveTask, removeTask } from '../store/actions/board.actions.js'
import { makeId } from '../services/util.service.js'
import { showErrorMsg } from '../services/event-bus.service.js'
import { getTaskActivity } from '../services/board/board.activity.js'
import {
    AttachmentIcon,
    ClockIcon,
    CommentIcon,
    CoverIcon,
    LabelsIcon,
    MembersIcon,
    TrashIcon,
} from '../assets/icons/task-icons.jsx'
import { TaskCover } from './task/TaskCover.jsx'
import { TaskDates } from './task/TaskDates.jsx'
import { TaskLabels } from './task/TaskLabels.jsx'
import { TaskMembers } from './task/TaskMembers.jsx'
import { UserAvatar } from './UserAvatar.jsx'
import { usePopoverPosition } from '../customHooks/usePopoverPosition.js'
import { usePopoverDismiss } from '../customHooks/usePopoverDismiss.js'

const QUICK_EDIT_ACTIONS = [
    { id: 'open', label: 'Open card' },
    { id: 'labels', label: 'Edit labels' },
    { id: 'members', label: 'Change members' },
    { id: 'cover', label: 'Change cover' },
    { id: 'dates', label: 'Edit dates' },
    { id: 'delete', label: 'Delete card' },
]

export function TaskQuickEdit({
    task,
    labels = [],
    boardId,
    groupId,
    cardRef,
    triggerRef,
    onClose,
}) {
    const [title, setTitle] = useState(task.title || '')
    const [description, setDescription] = useState(task.description || '')
    const [isDescriptionEditing, setIsDescriptionEditing] = useState(false)
    const [activeAction, setActiveAction] = useState('')
    const [isLabelsOpen, setIsLabelsOpen] = useState(false)
    const [isMembersOpen, setIsMembersOpen] = useState(false)
    const [isDatesOpen, setIsDatesOpen] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [position, setPosition] = useState(null)
    const popoverRef = useRef(null)
    const titleInputRef = useRef(null)
    const isSavingRef = useRef(false)
    const labelsTriggerRef = useRef(null)
    const membersTriggerRef = useRef(null)
    const datesTriggerRef = useRef(null)
    const coverTriggerRef = useRef(null)

    const coverPickerRef = usePopoverDismiss(
        activeAction === 'cover',
        () => setActiveAction(''),
        coverTriggerRef
    )

    const deleteTriggerRef = useRef(null)

    const deletePopupRef = usePopoverDismiss(
        activeAction === 'delete',
        () => setActiveAction(''),
        deleteTriggerRef
    )

    const deletePosition = usePopoverPosition(
        activeAction === 'delete',
        deleteTriggerRef,
        deletePopupRef
    )

    const coverPosition = usePopoverPosition(
        activeAction === 'cover',
        coverTriggerRef,
        coverPickerRef
    )
    const board = useSelector(storeState => storeState.boardModule.board)
    const currentGroup = board?.groups.find(group => group.id === groupId)
    const currentTask = currentGroup?.tasks.find(item => item.id === task.id) || task
    const taskLabels = board?.labels || labels
    const members = board?.members || []
    const assignedMembers = members.filter(member =>
        currentTask.memberIds?.includes(member._id)
    )
    const selectedLabels = taskLabels.filter(label =>
        currentTask.labelIds?.includes(label.id)
    )
    const dueDate = currentTask.dueDate ? new Date(currentTask.dueDate) : null
    const hasValidDueDate = dueDate && !Number.isNaN(dueDate.getTime())



    useEffect(() => {
        titleInputRef.current?.focus()

        function handleKeyDown(ev) {
            if (ev.key === 'Escape') {
                ev.preventDefault()
                onClose()
                triggerRef.current?.focus()
            }
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [onClose, triggerRef])

    useLayoutEffect(() => {
        const titleInput = titleInputRef.current
        if (titleInput) {
            titleInput.style.height = 'auto'
            titleInput.style.height = `${titleInput.scrollHeight}px`
        }
    }, [title])

    useLayoutEffect(() => {
        function updatePosition() {
            const anchor = cardRef.current
            const popover = popoverRef.current
            if (!anchor || !popover) return

            const rect = anchor.getBoundingClientRect()
            const zoom = popover.currentCSSZoom || 1
            const margin = 12
            const viewportWidth = window.innerWidth * zoom
            const viewportHeight = window.innerHeight * zoom
            const popoverRect = popover.getBoundingClientRect()
            const shouldFlipLeft =
                rect.right + popoverRect.width > viewportWidth - margin * zoom
            const left = shouldFlipLeft
                ? Math.max(margin * zoom, rect.right - popoverRect.width)
                : Math.min(
                    rect.left,
                    viewportWidth - popoverRect.width - margin * zoom,
                )
            const top = Math.max(
                margin * zoom,
                Math.min(
                    rect.top,
                    viewportHeight - popoverRect.height - margin * zoom,
                ),
            )

            setPosition({
                top: top / zoom,
                left: left / zoom,
                cardWidth: rect.width / zoom,
                shouldFlipLeft,
            })
        }

        updatePosition()
        const observer = new ResizeObserver(updatePosition)
        if (popoverRef.current) observer.observe(popoverRef.current)
        if (cardRef.current) observer.observe(cardRef.current)
        window.addEventListener('resize', updatePosition)
        window.addEventListener('scroll', updatePosition, true)

        return () => {
            observer.disconnect()
            window.removeEventListener('resize', updatePosition)
            window.removeEventListener('scroll', updatePosition, true)
        }
    }, [activeAction, cardRef])

    async function onSaveFields(fields) {
        if (!board || !currentGroup || !currentTask) {
            showErrorMsg('Cannot save card changes')
            return false
        }

        try {
            const activity = getTaskActivity(
                currentGroup,
                currentTask,
                fields,
                members,
                taskLabels,
            )
            await saveTask(boardId, groupId, task.id, fields, activity)
            return true
        } catch (err) {
            console.error('Unable to save quick card edits', err)
            showErrorMsg('Cannot save card changes')
            return false
        }
    }

    async function onSaveCard() {
        if (isSavingRef.current) return

        const nextTitle = title.trim()
        if (!nextTitle) {
            titleInputRef.current?.focus()
            return
        }

        isSavingRef.current = true
        setIsSaving(true)

        try {
            const wasSaved = await onSaveFields({
                title: nextTitle,
                description: description.trim(),
            })

            if (wasSaved) {
                onClose()
                triggerRef.current?.focus()
            }
        } finally {
            isSavingRef.current = false
            setIsSaving(false)
        }
    }

    async function onCreateLabel(labelData) {
        if (!board || !currentGroup || !currentTask) {
            showErrorMsg('Cannot create a label')
            return false
        }

        const label = { ...labelData, id: makeId() }
        const updatedBoard = {
            ...board,
            labels: [...(board.labels || []), label],
            groups: board.groups.map(group => group.id !== groupId
                ? group
                : {
                    ...group,
                    tasks: group.tasks.map(item => item.id !== task.id
                        ? item
                        : {
                            ...item,
                            labelIds: [...(item.labelIds || []), label.id],
                        }),
                }),
        }

        try {
            await saveBoard(updatedBoard)
            return true
        } catch (err) {
            console.error('Unable to create card label', err)
            showErrorMsg('Cannot create a label')
            return false
        }
    }

    async function onDeleteTask() {


        try {
            await removeTask(boardId, groupId, task.id)
            onClose()
        } catch (err) {
            showErrorMsg('Cannot delete card')
        }
    }

    function onToggleAction(action, trigger) {
        if (action === 'delete') {
            deleteTriggerRef.current = trigger
        }

        if (action === 'cover') {
            coverTriggerRef.current = trigger
        }

        if (action === 'labels') {
            labelsTriggerRef.current = trigger
            setActiveAction(isLabelsOpen ? '' : 'labels')
            setIsLabelsOpen(!isLabelsOpen)
            setIsMembersOpen(false)
            setIsDatesOpen(false)
            return
        }

        if (action === 'members') {
            membersTriggerRef.current = trigger
            setActiveAction(isMembersOpen ? '' : 'members')
            setIsMembersOpen(!isMembersOpen)
            setIsLabelsOpen(false)
            setIsDatesOpen(false)
            return
        }

        if (action === 'dates') {
            datesTriggerRef.current = trigger
            setActiveAction(isDatesOpen ? '' : 'dates')
            setIsDatesOpen(!isDatesOpen)
            setIsLabelsOpen(false)
            setIsMembersOpen(false)
            return
        }

        setActiveAction(currentAction => currentAction === action ? '' : action)
        setIsLabelsOpen(false)
        setIsMembersOpen(false)
        setIsDatesOpen(false)
    }

    function onSelectCoverColor(color) {
        onSaveFields({
            style: {
                ...currentTask.style,
                backgroundColor: color,
                backgroundImage: '',
            },
        })
    }

    function onRemoveCover() {
        onSaveFields({
            style: {
                ...currentTask.style,
                backgroundColor: '',
                backgroundImage: '',
            },
        })
    }

    const quickEditContent = (
        <div className="task-quick-edit">
            <button
                className="task-quick-edit-backdrop"
                type="button"
                aria-label="Close quick edit"
                onClick={() => {
                    onClose()
                    triggerRef.current?.focus()
                }}
            />
            <div
                className={`task-quick-edit-popover${position?.shouldFlipLeft ? ' flip-left' : ''}`}
                ref={popoverRef}
                style={position ? {
                    top: position.top,
                    left: position.left,
                } : undefined}
                role="dialog"
                aria-label="Quick edit card"
            >
                <div
                    className="task-quick-edit-left"
                    style={position ? { width: position.cardWidth } : undefined}
                >
                    <article className="task-quick-edit-card">
                        {(currentTask.style?.backgroundImage || currentTask.style?.backgroundColor) && (
                            <div
                                className={`task-quick-edit-cover${currentTask.style.backgroundImage ? ' has-image' : ''}`}
                                style={{
                                    backgroundColor: currentTask.style.backgroundColor,
                                    backgroundImage: currentTask.style.backgroundImage
                                        ? `url("${currentTask.style.backgroundImage}")`
                                        : undefined,
                                }}
                            />
                        )}
                        <div className="task-quick-edit-content">
                            {selectedLabels.length > 0 && (
                                <div className="task-quick-edit-labels">
                                    {selectedLabels.map(label => (
                                        <span
                                            className="task-quick-edit-label"
                                            key={label.id}
                                            style={{
                                                backgroundColor: label.color || 'var(--board-border)',
                                                color: label.fontColor || 'var(--board-text)',
                                            }}
                                            aria-label={label.title || 'Card label'}
                                        >
                                            {label.title}
                                        </span>
                                    ))}
                                </div>
                            )}
                            <textarea
                                ref={titleInputRef}
                                className="task-quick-edit-title"
                                rows="1"
                                aria-label="Card title"
                                value={title}
                                onChange={ev => setTitle(ev.target.value)}
                                onInput={ev => {
                                    ev.currentTarget.style.height = 'auto'
                                    ev.currentTarget.style.height = `${ev.currentTarget.scrollHeight}px`
                                }}
                                onKeyDown={ev => {
                                    if (ev.key === 'Enter' && !ev.shiftKey) {
                                        ev.preventDefault()
                                        onSaveCard()
                                    }
                                }}
                            />
                            {isDescriptionEditing ? (
                                <textarea
                                    className="task-quick-edit-description"
                                    aria-label="Card description"
                                    placeholder="Add a more detailed description..."
                                    value={description}
                                    onChange={ev => setDescription(ev.target.value)}
                                />
                            ) : description ? (
                                <button
                                    className="task-quick-edit-description-display"
                                    type="button"
                                    aria-label="Edit card description"
                                    onClick={() => setIsDescriptionEditing(true)}
                                >
                                    {description}
                                </button>
                            ) : null}
                            <div className="task-quick-edit-meta">
                                {hasValidDueDate && (
                                    <span className="task-quick-edit-badge" title="Due date">
                                        {ClockIcon}
                                        {dueDate.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                    </span>
                                )}
                                {currentTask.comments?.length > 0 && (
                                    <span className="task-quick-edit-badge" title="Comments">
                                        {CommentIcon}
                                        {currentTask.comments.length}
                                    </span>
                                )}
                                {currentTask.attachments?.length > 0 && (
                                    <span className="task-quick-edit-badge" title="Attachments">
                                        {AttachmentIcon}
                                        {currentTask.attachments.length}
                                    </span>
                                )}
                                {assignedMembers.length > 0 && (
                                    <div className="task-quick-edit-members">
                                        {assignedMembers.map(member => (
                                            <UserAvatar
                                                key={member._id}
                                                user={member}
                                                size={26}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </article>
                    <button className="task-quick-edit-save" type="button" onClick={onSaveCard} disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Save'}
                    </button>
                </div>

                <div className="task-quick-edit-actions">
                    <ul className="task-quick-edit-action-menu">
                        {QUICK_EDIT_ACTIONS.map(action => (
                            <li key={action.id}>
                                {action.id === 'open' ? (
                                    <Link
                                        className="task-quick-edit-action"
                                        to={`/board/${boardId}/task/${task.id}`}
                                        onClick={() => {
                                            onClose()
                                            triggerRef.current?.focus()
                                        }}
                                    >
                                        <span className="task-quick-edit-action-icon" aria-hidden="true">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <rect x="3" y="4" width="18" height="16" rx="2" />
                                                <path d="M3 9h18" />
                                            </svg>
                                        </span>
                                        <span>{action.label}</span>
                                    </Link>
                                ) : (
                                    <button
                                        className={`task-quick-edit-action${activeAction === action.id ? ' active' : ''}`}
                                        type="button"
                                        aria-expanded={activeAction === action.id}
                                        onClick={ev => onToggleAction(action.id, ev.currentTarget)}
                                    >
                                        <span className="task-quick-edit-action-icon" aria-hidden="true">
                                            {getQuickEditActionIcon(action.id)}
                                        </span>
                                        <span>{action.label}</span>
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>

                    {activeAction === 'delete' && (
                        <section
                            className="task-quick-edit-delete-confirm"
                            ref={deletePopupRef}
                            style={deletePosition}
                        >
                            <h4>Delete card?</h4>
                            <p>Deleting this card is permanent and cannot be undone.</p>

                            <button type="button" onClick={onDeleteTask}>
                                Delete
                            </button>

                            <button type="button" onClick={() => setActiveAction('')}>
                                Cancel
                            </button>
                        </section>
                    )}

                    {activeAction === 'labels' && (
                        <div className="task-quick-edit-feature is-direct-picker">
                            <TaskLabels
                                labels={taskLabels}
                                labelIds={currentTask.labelIds || []}
                                onChange={labelIds => onSaveFields({ labelIds })}
                                onCreateLabel={onCreateLabel}
                                isOpen={isLabelsOpen}
                                setIsOpen={setIsLabelsOpen}
                                triggerRef={labelsTriggerRef}
                            />
                        </div>
                    )}
                    {activeAction === 'members' && (

                        <TaskMembers
                            members={members}
                            memberIds={currentTask.memberIds || []}
                            onChange={memberIds => onSaveFields({ memberIds })}
                            isOpen={isMembersOpen}
                            setIsOpen={setIsMembersOpen}
                            triggerRef={membersTriggerRef}
                            pickerOnly={true}
                        />

                    )}
                    {activeAction === 'cover' && (
                        <section
                            className="task-toolbar-popover"
                            ref={coverPickerRef}
                            style={{ position: 'fixed', ...coverPosition }}
                            role="dialog"
                            aria-label="Cover"
                        >
                            <TaskCover
                                selectedColor={currentTask.style?.backgroundColor}
                                onSelectColor={onSelectCoverColor}
                                onRemoveCover={onRemoveCover}
                            />
                        </section>
                    )}
                    {activeAction === 'dates' && (

                        <TaskDates
                            dueDate={currentTask.dueDate || ''}
                            startDate={currentTask.startDate || ''}
                            dueTime={currentTask.dueTime || ''}
                            recurring={currentTask.recurring || 'never'}
                            reminder={currentTask.reminder || '1d'}
                            onChange={onSaveFields}
                            isOpen={isDatesOpen}
                            setIsOpen={setIsDatesOpen}
                            triggerRef={datesTriggerRef}
                            pickerOnly={true}
                        />

                    )}
                </div>
            </div>
        </div>
    )

    return createPortal(quickEditContent, document.body)
}

function getQuickEditActionIcon(actionId) {
    switch (actionId) {
        case 'labels':
            return LabelsIcon
        case 'members':
            return MembersIcon
        case 'cover':
            return CoverIcon
        case 'dates':
            return ClockIcon
        case 'delete':
            return TrashIcon
        default:
            return null
    }
}

TaskQuickEdit.propTypes = {
    task: PropTypes.object.isRequired,
    labels: PropTypes.array,
    boardId: PropTypes.string.isRequired,
    groupId: PropTypes.string.isRequired,
    cardRef: PropTypes.object.isRequired,
    triggerRef: PropTypes.object.isRequired,
    onClose: PropTypes.func.isRequired,
}
