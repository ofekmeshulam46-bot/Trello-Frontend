import { useEffect, useState } from "react"
import { makeId } from "../../services/util.service.js"
import {
    ChecklistIcon,
    ChevronDownIcon,
    ChevronRightIcon,
    MoreIcon,
} from "../../assets/icons/task-icons.jsx"
import { usePopoverDismiss } from '../../customHooks/usePopoverDismiss.js'

export function TaskChecklist({
    checklist,
    onUpdate,
    onDelete,
    isAddingItem,
    onStartAdd,
    onCancelAdd
}) {
    const [showCheckedItems, setShowCheckedItems] = useState(false)
    const [isExpanded, setIsExpanded] = useState(true)
    const [newChecklistItemTitle, setNewChecklistItemTitle] = useState('')
    const [openItemMenuId, setOpenItemMenuId] = useState('')
    const [editingItem, setEditingItem] = useState(null)

    const [isEditingTitle, setIsEditingTitle] = useState(false)
    const [checklistTitle, setChecklistTitle] = useState(checklist.title)


    const menuRef = usePopoverDismiss(
        Boolean(openItemMenuId),
        () => setOpenItemMenuId('')
    )

    const todos = checklist.todos || []
    const checkedCount = todos.filter(todo => todo.isDone).length
    const progress = todos.length
        ? Math.round((checkedCount / todos.length) * 100)
        : 0

    useEffect(() => {
        setNewChecklistItemTitle('')
    }, [isAddingItem])

    async function onToggleChecklistItem(todoId, isDone) {
        const updatedTodos = todos.map(todo =>
            todo.id === todoId ? { ...todo, isDone } : todo
        )

        await onUpdate({ todos: updatedTodos })
    }

    async function onAddChecklistItem(ev) {
        ev.preventDefault()

        const title = newChecklistItemTitle.trim()
        if (!title) return

        const input = ev.currentTarget.querySelector('input')

        const wasSaved = await onUpdate({
            todos: [...todos, {
                id: makeId(),
                title,
                isDone: false
            }]
        })

        if (wasSaved) {
            setNewChecklistItemTitle('')
            requestAnimationFrame(() => input?.focus())
        }
    }

    async function onDeleteItem(todoId) {
        const updatedTodos = todos.filter(todo => todo.id !== todoId)
        const wasSaved = await onUpdate({ todos: updatedTodos })

        if (wasSaved) setOpenItemMenuId('')
    }

    async function onSaveItem(ev) {
        ev.preventDefault()

        const title = editingItem.title.trim()
        if (!title) return

        const updatedTodos = todos.map(todo =>
            todo.id === editingItem.id
                ? { ...todo, title }
                : todo
        )

        const wasSaved = await onUpdate({ todos: updatedTodos })

        if (wasSaved) setEditingItem(null)
    }

    async function onSaveChecklistTitle() {
        const title = checklistTitle.trim()

        if (!title || title === checklist.title) {
            setIsEditingTitle(false)
            return
        }

        const wasSaved = await onUpdate({ title })
        if (wasSaved) setIsEditingTitle(false)
    }

    return (

        <section
            className="modal-section task-checklist-section"
            id={`task-checklist-${checklist.id}`}

        >
            <div className="section-header">
                <h2>
                    <button
                        className="task-checklist-heading-toggle"
                        type="button"
                        aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${checklist.title || 'Checklist'}`}
                        aria-expanded={isExpanded}
                        onClick={() => setIsExpanded(prev => !prev)}
                    >
                        {isExpanded ? (
                            <>
                                <span className="task-checklist-toggle-default">{ChecklistIcon}</span>
                                <span className="task-checklist-toggle-hover">{ChevronDownIcon}</span>
                            </>
                        ) : ChevronRightIcon}
                    </button>

                    {isEditingTitle ? (
                        <input
                            className="task-checklist-title-input"
                            value={checklistTitle}
                            onChange={ev => setChecklistTitle(ev.target.value)}
                            onBlur={onSaveChecklistTitle}
                            onKeyDown={ev => {
                                if (ev.key === 'Enter') ev.currentTarget.blur()
                            }}
                            autoFocus
                            onFocus={ev => ev.currentTarget.select()}
                        />
                    ) : (
                        <span onClick={() => {
                            setChecklistTitle(checklist.title || '')
                            setIsEditingTitle(true)
                        }}>
                            {checklist.title || 'Checklist'}
                        </span>
                    )}
                </h2>
                {isExpanded && !isEditingTitle && (
                    <div className="task-checklist-actions">
                        {checkedCount > 0 && (
                        <button
                            className="task-checklist-toggle"
                            type="button"
                            onClick={() => setShowCheckedItems(prev => !prev)}
                        >
                            {showCheckedItems ? 'Hide' : 'Show'} checked items ({checkedCount})
                        </button>
                        )}
                        <button
                            className="task-checklist-delete"
                            type="button"
                            onClick={onDelete}
                        >
                            Delete
                        </button>
                    </div>
                )}
            </div>
            <div className="task-checklist-content" hidden={!isExpanded}>
                <div className="task-checklist">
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
                                className={`task-checklist-progress-fill${progress === 100 ? ' is-done' : ''}`}
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    {todos
                        .filter(todo => showCheckedItems || !todo.isDone)
                        .map(todo => (
                            <div className="task-checklist-item" key={todo.id}>
                                <div className="task-checklist-item-label">
                                    <input
                                        type="checkbox"
                                        aria-label={todo.title}
                                        checked={Boolean(todo.isDone)}
                                        onChange={ev => onToggleChecklistItem(
                                            todo.id,
                                            ev.target.checked
                                        )}
                                    />
                                    {editingItem?.id === todo.id ? (
                                        <form className="task-checklist-item-editor" onSubmit={onSaveItem}>
                                            <textarea
                                                value={editingItem.title}
                                                onChange={ev => setEditingItem(prev => ({
                                                    ...prev,
                                                    title: ev.target.value
                                                }))}
                                                autoFocus
                                                onKeyDown={ev => {
                                                    if (ev.key === 'Enter') {
                                                        ev.preventDefault()
                                                        ev.currentTarget.form?.requestSubmit()
                                                    }
                                                }}
                                            />

                                            <div>
                                                <button className="task-primary-btn" type="submit">
                                                    Save
                                                </button>

                                                <button type="button" onClick={() => setEditingItem(null)}>
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <button
                                            className="task-checklist-item-title"
                                            type="button"
                                            onClick={() => setEditingItem({
                                                id: todo.id,
                                                title: todo.title
                                            })}
                                        >
                                            {todo.title}
                                        </button>
                                    )}

                                </div>

                                <div
                                    className="task-item-menu-anchor"
                                    ref={openItemMenuId === todo.id ? menuRef : null}
                                >
                                    <button
                                        className="task-icon-btn task-item-menu-btn"
                                        type="button"
                                        aria-label="Item actions"
                                        aria-expanded={openItemMenuId === todo.id}
                                        onClick={() => setOpenItemMenuId(prev =>
                                            prev === todo.id ? '' : todo.id
                                        )}
                                    >
                                        {MoreIcon}
                                    </button>

                                    {openItemMenuId === todo.id && (
                                        <div className="task-popover task-item-menu">
                                            <button
                                                type="button"
                                                onClick={() => onDeleteItem(todo.id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                    {isAddingItem ? (
                        <form
                            className="task-add-todo-form"
                            onSubmit={onAddChecklistItem}
                        >
                            <input
                                type="text"
                                aria-label="New checklist item"
                                placeholder="Add an item"
                                value={newChecklistItemTitle}
                                onChange={ev => setNewChecklistItemTitle(ev.target.value)}
                                autoFocus
                            />
                            <button
                                className="task-primary-btn"
                                type="submit"
                                disabled={!newChecklistItemTitle.trim()}>
                                Add
                            </button>
                            <button
                                type="button"
                                onClick={onCancelAdd}
                            >
                                Cancel
                            </button>
                        </form>
                    ) : (
                        <button
                            className="task-checklist-add-button"
                            type="button"
                            onClick={onStartAdd}
                        >
                            Add an item
                        </button>
                    )}
                </div>
            </div>
        </section>
    )
}