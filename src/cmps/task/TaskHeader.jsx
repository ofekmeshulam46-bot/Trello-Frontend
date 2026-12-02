import {
    CloseIcon,
    CoverIcon,
    EyeIcon,
    MoreIcon,
} from "../../assets/icons/task-icons.jsx"

export function TaskHeader({ task, group, onClose, onRemoveCover }) {
    return <header
        className={`task-header${task.style?.backgroundImage ? ' has-image' : ''}`}
        style={{
            backgroundColor: task.style?.backgroundColor || 'var(--board-muted-text)',
            backgroundImage: task.style?.backgroundImage
                ? `url("${task.style.backgroundImage}")`
                : undefined,
        }}
    >
        <span className="status">{group?.title}</span>
        <div className="actions">
            {task.style?.backgroundImage && (
                <details className="task-cover-picker">
                    <summary className="task-cover-trigger" aria-label="Cover" title="Cover">
                        {CoverIcon}
                    </summary>
                    <div className="task-cover-menu">
                        <button type="button" onClick={onRemoveCover}>Remove cover</button>
                    </div>
                </details>
            )}
            <button type="button" aria-label="Watch" title="Watch">
                {EyeIcon}
            </button>
            <button type="button" aria-label="More" title="More">
                {MoreIcon}
            </button>
            <button type="button" aria-label="Close task details" onClick={onClose}>
                {CloseIcon}
            </button>
        </div>
    </header>
}