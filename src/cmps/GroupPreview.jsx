import { TaskList } from "./TaskList.jsx"
import {
    addTask,
    removeGroup,
    updateGroup,
    updateGroupColor,
} from "../store/actions/board.actions.js"
import { useState, useRef, useEffect } from 'react'
import PropTypes from 'prop-types'
import { draggable } from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import { disableNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/utils/disable-native-drag-preview'

const GROUP_COLORS = [
    { name: 'Green', hex: '#22a06b' },
    { name: 'Yellow', hex: '#e2b203' },
    { name: 'Orange', hex: '#faa53d' },
    { name: 'Red', hex: '#f87168' },
    { name: 'Purple', hex: '#9f8fef' },
    { name: 'Blue', hex: '#579dff' },
    { name: 'Teal', hex: '#6cc3e0' },
    { name: 'Lime', hex: '#94c748' },
    { name: 'Magenta', hex: '#e774bb' },
    { name: 'Gray', hex: '#8590a2' },
]

const GROUP_ACTIONS = [
    'Add card',
    'Copy list',
    'Move list',
    'Move all cards in this list',
    'Sort by',
    'Pin list',
    'Watch',
]

export function GroupPreview({
    group,
    labels = [],
    boardId,
    draggingTaskId,
    onGroupDragStart,
    onGroupDragEnd,
    onTaskDragStart,
    onTaskDragEnd,
    onDropTask,
    onPreviewTaskMove,
}) {

    const tasks = group.tasks
    const [isEditing, setIsEditing] = useState(false)
    const [editedTitle, setEditedTitle] = useState('')
    const [isAddingTask, setIsAddingTask] = useState(false)
    const [newTaskTitle, setNewTaskTitle] = useState('')
    const [isGroupMenuOpen, setIsGroupMenuOpen] = useState(false)
    const [isColorSectionExpanded, setIsColorSectionExpanded] = useState(true)
    const [selectedGroupColor, setSelectedGroupColor] = useState(() => {
        const backgroundColor = group.style?.backgroundColor
        return backgroundColor === '#ffffff'
            ? null
            : backgroundColor || '#8590a2'
    })
    const addTaskRef = useRef(null)
    const groupElementRef = useRef(null)
    const groupTitleRef = useRef(null)
    const groupMenuRef = useRef(null)
    const groupMenuTriggerRef = useRef(null)
    const isSavingTaskRef = useRef(false)
    const taskInputRef = useRef(null)

    useEffect(() => {
        const element = groupElementRef.current
        const dragHandle = groupTitleRef.current
        if (!element || !dragHandle) return

        return draggable({
            element,
            dragHandle,
            getInitialData: () => ({
                type: 'group',
                groupId: group.id,
            }),
            onGenerateDragPreview: ({ nativeSetDragImage }) => {
                disableNativeDragPreview({ nativeSetDragImage })
            },
            onDragStart: () => onGroupDragStart(group.id),
            onDrop: onGroupDragEnd,
        })
    }, [group.id, isEditing, onGroupDragEnd, onGroupDragStart])



    useEffect(() => {
        if (!isAddingTask) return

        function handleOutsideClick(ev) {
            if (
                addTaskRef.current &&
                !addTaskRef.current.contains(ev.target)
            ) {
                onCancelAddTask()
            }
        }

        document.addEventListener('pointerdown', handleOutsideClick)

        return () => {
            document.removeEventListener('pointerdown', handleOutsideClick)
        }
    }, [isAddingTask])

    useEffect(() => {
        if (!isGroupMenuOpen) return

        function handleOutsideClick(ev) {
            if (groupMenuRef.current && !groupMenuRef.current.contains(ev.target)) {
                setIsGroupMenuOpen(false)
            }
        }

        function handleEscape(ev) {
            if (ev.key === 'Escape') {
                setIsGroupMenuOpen(false)
                groupMenuTriggerRef.current?.focus()
            }
        }

        document.addEventListener('pointerdown', handleOutsideClick)
        document.addEventListener('keydown', handleEscape)

        return () => {
            document.removeEventListener('pointerdown', handleOutsideClick)
            document.removeEventListener('keydown', handleEscape)
        }
    }, [isGroupMenuOpen])


    async function onSaveGroupTitle() {
        const title = editedTitle.trim()

        setIsEditing(false)

        if (!title || title === group.title) return

        try {
            await updateGroup(boardId, group.id, title)
        } catch (err) {
            console.error('Failed to update group title:', err)
            alert('Could not rename the list')
        }
    }



    async function saveNewTask(keepOpen = true) {
        if (isSavingTaskRef.current) return

        const title = newTaskTitle.trim()

        if (!title) return

        isSavingTaskRef.current = true

        try {
            await addTask(boardId, group.id, title)

            setNewTaskTitle('')
            setIsAddingTask(keepOpen)

            if (keepOpen) {
                taskInputRef.current?.focus()
            }

        } catch (err) {
            console.error('Failed to add task:', err)
            alert('Could not create task')
        } finally {
            isSavingTaskRef.current = false
        }
    }

    async function onAddTask(ev) {
        ev.preventDefault()
        await saveNewTask(true)
    }



    function onCancelAddTask() {
        setIsAddingTask(false)
        setNewTaskTitle('')
    }

    function onGroupMenuAction(action) {
        console.log('Clicked:', action)
    }

    async function onSelectGroupColor(color) {
        try {
            await updateGroupColor(boardId, group.id, color)
            setSelectedGroupColor(color)
        } catch (err) {
            console.error('Failed to update list color:', err)
            alert('Could not update list color. Please try again.')
        }
    }

    async function onRemoveGroupColor() {
        try {
            await updateGroupColor(boardId, group.id, '#ffffff')
            setSelectedGroupColor(null)
        } catch (err) {
            console.error('Failed to remove list color:', err)
            alert('Could not remove list color. Please try again.')
        }
    }

    async function onRemoveGroup() {
        setIsGroupMenuOpen(false)

        try {
            await removeGroup(boardId, group.id)
        } catch (err) {
            console.error('Failed to remove list:', err)
            alert('Could not remove the list. Please try again.')
        }
    }

    return <article
        ref={groupElementRef}
        className={`group-preview${isGroupMenuOpen ? ' group-menu-open' : ''}`}
        style={{ backgroundColor: group.style?.backgroundColor || 'var(--list-bg)' }}
    >
        <header className="group-header">
            {isEditing ? (
                <input
                    type="text"
                    value={editedTitle}
                    autoFocus
                    onChange={ev => setEditedTitle(ev.target.value)}
                    onBlur={onSaveGroupTitle}
                    onKeyDown={ev => {
                        if (ev.key === 'Enter') {
                            ev.currentTarget.blur()
                        }

                        if (ev.key === 'Escape') {
                            setIsEditing(false)
                        }
                    }}
                    aria-label="Group title"
                />
            ) : (
                <h2
                    ref={groupTitleRef}
                    onClick={() => {
                        setEditedTitle(group.title)
                        setIsEditing(true)
                    }}
                    title="Click to rename list"
                    style={{ cursor: 'pointer' }}
                >
                    {group.title}
                </h2>
            )}
            <span className="group-task-count">{tasks.length}</span>
            <div className="group-menu-container" ref={groupMenuRef}>
                <button
                    ref={groupMenuTriggerRef}
                    className="group-menu-trigger"
                    type="button"
                    aria-label={`More options for ${group.title}`}
                    aria-haspopup="dialog"
                    aria-expanded={isGroupMenuOpen}
                    aria-controls={`group-actions-${group.id}`}
                    onClick={() => setIsGroupMenuOpen(prev => !prev)}
                >
                    •••
                </button>
                {isGroupMenuOpen && (
                    <div
                        id={`group-actions-${group.id}`}
                        className="group-actions-popover"
                        role="dialog"
                        aria-label={`List actions for ${group.title}`}
                    >
                        <header className="group-actions-header">
                            <span className="group-actions-title">List actions</span>
                            <button
                                className="group-actions-close"
                                type="button"
                                onClick={() => {
                                    setIsGroupMenuOpen(false)
                                    groupMenuTriggerRef.current?.focus()
                                }}
                                aria-label="Close list actions"
                            >
                                ×
                            </button>
                        </header>

                        <ul className="group-actions-list">
                            {GROUP_ACTIONS.map(action => (
                                <li key={action}>
                                    <button
                                        className="group-actions-item"
                                        type="button"
                                        onClick={() => onGroupMenuAction(action)}
                                    >
                                        {action}
                                    </button>
                                </li>
                            ))}
                        </ul>

                        <div className="group-actions-divider" />

                        <section>
                            <button
                                className="group-actions-section-toggle"
                                type="button"
                                aria-controls={`group-color-section-${group.id}`}
                                aria-expanded={isColorSectionExpanded}
                                onClick={() => setIsColorSectionExpanded(prev => !prev)}
                            >
                                <span>Change list color</span>
                                <svg
                                    className="group-actions-chevron"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <polyline points="18 15 12 9 6 15" />
                                </svg>
                            </button>

                            <div
                                className="group-actions-section-content"
                                id={`group-color-section-${group.id}`}
                                hidden={!isColorSectionExpanded}
                            >
                                <div className="group-actions-color-grid">
                                    {GROUP_COLORS.map(color => (
                                        <button
                                            key={color.hex}
                                            className={`group-actions-color-swatch${selectedGroupColor === color.hex ? ' selected' : ''}`}
                                            type="button"
                                            style={{ backgroundColor: color.hex }}
                                            title={color.name}
                                            aria-label={color.name}
                                            aria-pressed={selectedGroupColor === color.hex}
                                            onClick={() => onSelectGroupColor(color.hex)}
                                        >
                                            {selectedGroupColor === color.hex && (
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    aria-hidden="true"
                                                >
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                            )}
                                        </button>
                                    ))}
                                </div>

                                <div className="group-actions-remove-color">
                                    <button
                                        className="group-actions-remove-color-button"
                                        type="button"
                                        disabled={!selectedGroupColor}
                                        onClick={onRemoveGroupColor}
                                    >
                                        <span aria-hidden="true">×</span>
                                        Remove color
                                    </button>
                                </div>
                            </div>
                        </section>

                        <div className="group-actions-divider" />

                        <ul className="group-actions-list">
                            {[
                                'Remove this list',
                                'Archive all cards in this list',
                            ].map(action => (
                                <li key={action}>
                                    <button
                                        className="group-actions-item"
                                        type="button"
                                        onClick={() => {
                                            if (action === 'Remove this list') {
                                                onRemoveGroup()
                                                return
                                            }
                                            onGroupMenuAction(action)
                                        }}
                                    >
                                        {action}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </header>
        <TaskList
            tasks={tasks}
            labels={labels}
            boardId={boardId}
            groupId={group.id}
            draggingTaskId={draggingTaskId}
            onTaskDragStart={onTaskDragStart}
            onTaskDragEnd={onTaskDragEnd}
            onDropTask={onDropTask}
            onPreviewTaskMove={onPreviewTaskMove}
        />


        {isAddingTask ? (
            <form
                ref={addTaskRef}
                className="add-task-form"
                onSubmit={onAddTask}
            >
                <textarea
                    ref={taskInputRef}
                    className="add-task-input"
                    placeholder="Enter a title for this card..."
                    value={newTaskTitle}
                    onChange={ev => setNewTaskTitle(ev.target.value)}
                    onKeyDown={ev => {
                        if (ev.key === 'Escape') {
                            ev.preventDefault()
                            onCancelAddTask()
                            return
                        }

                        if (
                            ev.key === 'Enter' &&
                            !ev.shiftKey &&
                            !ev.ctrlKey &&
                            !ev.metaKey
                        ) {
                            ev.preventDefault()
                            ev.currentTarget.form.requestSubmit()
                        }
                        if (ev.key === 'Enter' && !ev.shiftKey) {
                            ev.preventDefault()
                            ev.currentTarget.form.requestSubmit()
                        }
                    }}
                    autoFocus
                    rows={2}
                />

                <div className="add-task-actions">
                    <button
                        type="submit"
                        className="add-task-submit"
                        disabled={!newTaskTitle.trim()}
                    >
                        Add card
                    </button>

                    <button
                        type="button"
                        className="add-task-cancel"
                        onClick={onCancelAddTask}
                        aria-label="Cancel adding card"
                    >
                        ×
                    </button>
                </div>
            </form>
        ) : (
            <button
                className="add-task"
                type="button"
                onClick={() => setIsAddingTask(true)}
            >
                <span>＋</span> Add a card
            </button>
        )}
        {/* <pre>{JSON.stringify(group, null, 2)}</pre> */}
    </article>
}

GroupPreview.propTypes = {
    group: PropTypes.shape({
        id: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired,
        tasks: PropTypes.array,
        style: PropTypes.shape({
            backgroundColor: PropTypes.string,
        }),
    }).isRequired,
    labels: PropTypes.array,
    boardId: PropTypes.string.isRequired,
    onGroupDragStart: PropTypes.func.isRequired,
    onGroupDragEnd: PropTypes.func.isRequired,
    draggingTaskId: PropTypes.string,
    onTaskDragStart: PropTypes.func.isRequired,
    onTaskDragEnd: PropTypes.func.isRequired,
    onDropTask: PropTypes.func.isRequired,
    onPreviewTaskMove: PropTypes.func.isRequired,
}