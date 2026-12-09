import { useEffect, useState } from "react"
import { CircleIcon, CircleCheckIcon } from "../../assets/icons/task-icons.jsx"

export function TaskTitle({
    savedTitle = '',
    onSaveTitle,
    isDone,
    onToggleComplete }) {

    const [title, setTitle] = useState(savedTitle)

    useEffect(() => {
        setTitle(savedTitle || '')
    }, [savedTitle])

    async function onBlur() {
        const newTitle = title.trim()

        if (!newTitle || newTitle === savedTitle) {
            setTitle(savedTitle)
            return
        }
        const isSaved = await onSaveTitle(newTitle)
        if (!isSaved) setTitle(savedTitle)
    }

    function onKeyDown(ev) {
        if (ev.key === 'Enter') ev.currentTarget.blur()
    }

    return (
        <div className="modal-title-row">
            {/* <span className="modal-title-complete" aria-hidden="true">{CircleIcon}</span> */}
            <button
                type="button"
                className={`task-icon-btn modal-title-complete${isDone ? ' is-done' : ''}`}
                onClick={onToggleComplete}
                aria-label={isDone ? 'Mark incomplete' : 'Mark complete'}
                aria-pressed={isDone}
            >
                {isDone ? CircleCheckIcon : CircleIcon}
            </button>
            <input
                className="modal-task-title"
                aria-label="Task title"
                type="text"
                value={title}
                onChange={ev => setTitle(ev.target.value)}
                onBlur={onBlur}
                onKeyDown={onKeyDown}
            />
        </div>
    )
}
