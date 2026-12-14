import { useState, useRef, useEffect } from "react"
import { usePopoverDismiss } from '../../customHooks/usePopoverDismiss.js'
import { makeId } from "../../services/util.service.js"
import {
    ChecklistIcon,
    CloseIcon,
} from "../../assets/icons/task-icons.jsx"
import { usePopoverPosition } from '../../customHooks/usePopoverPosition.js'

export function TaskChecklistAdd({
    checklists = [],
    onSave,
    onOpen,
    onCreated,
    isAddChecklistOpen,
    setIsAddChecklistOpen,
    triggerRef
}) {
    
    const [newChecklistTitle, setNewChecklistTitle] = useState('Checklist')
    const [copyChecklistId, setCopyChecklistId] = useState('')
    const [checklistCreateError, setChecklistCreateError] = useState('')


    const menuRef = usePopoverDismiss(
        isAddChecklistOpen,
        () => setIsAddChecklistOpen(false)
    )

   
    const popupRef = useRef(null)

    const position = usePopoverPosition(
        isAddChecklistOpen, triggerRef, popupRef
    )

    useEffect(() => {
    if (!isAddChecklistOpen) return

    setNewChecklistTitle('Checklist')
    setCopyChecklistId('')
    setChecklistCreateError('')
}, [isAddChecklistOpen])

function onOpenChecklist(ev) {
    if (isAddChecklistOpen) {
        setIsAddChecklistOpen(false)
        return
    }

    triggerRef.current = ev.currentTarget
    onOpen?.()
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

        onCreated?.(checklistId)
        requestAnimationFrame(() => {
            document.getElementById(`task-checklist-${checklistId}`)?.scrollIntoView({ behavior: 'smooth' })
        })
    }

    return (
        <div className="task-checklist-action-wrap" ref={menuRef}>
            <button
                className="task-toolbar-button"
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
                    className="task-popover task-checklist-create-popover"
                    role="dialog"
                    aria-label="Add checklist"
                    onSubmit={onCreateChecklist}
                    ref={popupRef}
                    style={{ position: 'fixed', ...position }}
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
                    <button
                        className="task-primary-btn task-checklist-create-submit"
                        type="submit">
                        Add
                    </button>
                </form>
            )}
        </div>
    )

}