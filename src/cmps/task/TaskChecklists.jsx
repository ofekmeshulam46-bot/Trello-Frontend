import { useEffect, useState } from "react"
import { makeId } from "../../services/util.service.js"
import {
    ChecklistIcon,
    ChevronDownIcon,
    ChevronRightIcon,
    CloseIcon,
} from "../../assets/icons/task-icons.jsx"

export function TaskChecklists({ checklists = [], onSave, children }) {
    const [showCheckedItems, setShowCheckedItems] = useState(false)
    const [activeChecklistId, setActiveChecklistId] = useState('')
    const [newChecklistItemTitle, setNewChecklistItemTitle] = useState('')
    const [isAddChecklistOpen, setIsAddChecklistOpen] = useState(false)
    const [newChecklistTitle, setNewChecklistTitle] = useState('Checklist')
    const [copyChecklistId, setCopyChecklistId] = useState('')
    const [checklistCreateError, setChecklistCreateError] = useState('')
    const [collapsedChecklistIds, setCollapsedChecklistIds] = useState([])

    useEffect(() => {
        if (!isAddChecklistOpen) return

        function onKeyDown(ev) {
            if (ev.key !== 'Escape') return
            ev.stopPropagation()
            setIsAddChecklistOpen(false)
        }

        document.addEventListener('keydown', onKeyDown, true)
        return () => document.removeEventListener('keydown', onKeyDown, true)
    }, [isAddChecklistOpen])

    async function onToggleChecklistItem(checklistId, todoId, isDone) {
        const updatedChecklists = checklists.map(checklist => checklist.id !== checklistId
            ? checklist
            : {
                ...checklist,
                todos: (checklist.todos || []).map(todo => todo.id === todoId
                    ? { ...todo, isDone }
                    : todo)
            })

        await onSave(updatedChecklists)
    }

    function onOpenChecklist() {
        if (isAddChecklistOpen) {
            setIsAddChecklistOpen(false)
            return
        }

        setNewChecklistTitle('Checklist')
        setCopyChecklistId('')
        setChecklistCreateError('')
        setActiveChecklistId('')
        setIsAddChecklistOpen(true)
    }

    async function onCreateChecklist(ev) {
        ev.preventDefault()
        const checklistTitle = newChecklistTitle.trim()
        if (!checklistTitle) return

        const sourceChecklist = checklists.find(checklist => checklist.id === copyChecklistId)
        const checklistId = makeId()
        const newChecklist = {
            id: checklistId,
            title: checklistTitle,
            todos: (sourceChecklist?.todos || []).map(todo => ({
                id: makeId(),
                title: todo.title,
                isDone: false,
            })),
        }
        const wasSaved = await onSave([...checklists, newChecklist])
        if (!wasSaved) {
            setChecklistCreateError('Unable to create checklist. Please try again.')
            return
        }

        setChecklistCreateError('')
        setIsAddChecklistOpen(false)
        setCollapsedChecklistIds(ids => ids.filter(id => id !== checklistId))
        setActiveChecklistId(checklistId)
        setNewChecklistItemTitle('')
        requestAnimationFrame(() => {
            document.getElementById(`task-checklist-${checklistId}`)?.scrollIntoView({ behavior: 'smooth' })
        })
    }

    async function onDeleteChecklist(checklistId) {
        const wasSaved = await onSave(checklists.filter(checklist => checklist.id !== checklistId))
        if (!wasSaved) return

        setCollapsedChecklistIds(ids => ids.filter(id => id !== checklistId))
        if (activeChecklistId === checklistId) {
            setActiveChecklistId('')
            setNewChecklistItemTitle('')
        }
    }

    function onToggleChecklistExpanded(checklistId) {
        setCollapsedChecklistIds(ids => ids.includes(checklistId)
            ? ids.filter(id => id !== checklistId)
            : [...ids, checklistId])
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

        const wasSaved = await onSave(updatedChecklists)
        if (wasSaved) {
            setNewChecklistItemTitle('')
            requestAnimationFrame(() => input?.focus())
        }
    }

    const action = (
        <div className="task-checklist-action-wrap">
            <button
                className="task-toolbar-button modal-action-button"
                type="button"
                aria-haspopup="dialog"
                aria-expanded={isAddChecklistOpen}
                onClick={onOpenChecklist}
            >
                <span aria-hidden="true">{ChecklistIcon}</span>
                Checklist
            </button>
            {isAddChecklistOpen && (
                <form
                    className="task-checklist-create-popover"
                    role="dialog"
                    aria-label="Add checklist"
                    onSubmit={onCreateChecklist}
                >
                    <header className="task-checklist-create-header">
                        <h3>Add checklist</h3>
                        <button
                            type="button"
                            aria-label="Close"
                            onClick={() => setIsAddChecklistOpen(false)}
                        >
                            {CloseIcon}
                        </button>
                    </header>
                    <label htmlFor="task-new-checklist-title">Title</label>
                    <input
                        id="task-new-checklist-title"
                        autoFocus
                        value={newChecklistTitle}
                        onFocus={ev => ev.currentTarget.select()}
                        onChange={ev => {
                            setNewChecklistTitle(ev.target.value)
                            setChecklistCreateError('')
                        }}
                        required
                    />
                    <label htmlFor="task-copy-checklist">Copy items from...</label>
                    <select
                        id="task-copy-checklist"
                        value={copyChecklistId}
                        onChange={ev => setCopyChecklistId(ev.target.value)}
                    >
                        <option value="">(none)</option>
                        {checklists.map(checklist => (
                            <option key={checklist.id} value={checklist.id}>
                                {checklist.title || 'Checklist'}
                            </option>
                        ))}
                    </select>
                    {checklistCreateError && (
                        <p className="task-checklist-create-error" role="alert">
                            {checklistCreateError}
                        </p>
                    )}
                    <button className="task-checklist-create-submit" type="submit">
                        Add
                    </button>
                </form>
            )}
        </div>
    )

    const sections = checklists.map(checklist => {
        const todos = checklist.todos || []
        const isExpanded = !collapsedChecklistIds.includes(checklist.id)
        const checkedCount = todos.filter(todo => todo.isDone).length
        const progress = todos.length
            ? Math.round((checkedCount / todos.length) * 100)
            : 0

        return (
            <section
                className="modal-section task-checklist-section"
                id={`task-checklist-${checklist.id}`}
                key={checklist.id}
            >
                <div className="section-header">
                    <h2>
                        <button
                            className="task-checklist-heading-toggle"
                            type="button"
                            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${checklist.title || 'Checklist'}`}
                            aria-expanded={isExpanded}
                            onClick={() => onToggleChecklistExpanded(checklist.id)}
                        >
                            {isExpanded ? (
                                <>
                                    <span className="task-checklist-toggle-default">{ChecklistIcon}</span>
                                    <span className="task-checklist-toggle-hover">{ChevronDownIcon}</span>
                                </>
                            ) : ChevronRightIcon}
                        </button>
                        {checklist.title || 'Checklist'}
                    </h2>
                    {isExpanded && (
                        <div className="task-checklist-actions">
                            <button
                                className="task-checklist-toggle"
                                type="button"
                                onClick={() => setShowCheckedItems(showing => !showing)}
                            >
                                {showCheckedItems ? 'Hide' : 'Show'} checked items ({checkedCount})
                            </button>
                            <button
                                className="task-checklist-delete"
                                type="button"
                                onClick={() => onDeleteChecklist(checklist.id)}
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
                </div>
            </section>
        )
    })

    return children({ action, sections })
}
