import { useEffect, useState } from "react"
import { CircleIcon } from "../../assets/icons/task-icons.jsx"

export function TaskTitle({ savedTitle = '', onSaveTitle }) {
    const [title, setTitle] = useState(savedTitle)

    useEffect(() => {
        setTitle(savedTitle || '')
    }, [savedTitle])

    function onBlur() {
        if (title !== savedTitle) onSaveTitle(title)
    }

    function onKeyDown(ev) {
        if (ev.key === 'Enter') ev.currentTarget.blur()
    }

    return (
        <div className="modal-title-row">
            <span className="modal-title-complete" aria-hidden="true">{CircleIcon}</span>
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
