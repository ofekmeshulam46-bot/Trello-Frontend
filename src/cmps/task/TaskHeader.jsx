import {
    CloseIcon,
    CoverIcon,
    EyeIcon,
    MoreIcon,
} from "../../assets/icons/task-icons.jsx"

export function TaskHeader({ task, group, onClose, onRemoveCover }) {
    const { backgroundImage, backgroundColor } = task.style || {}

    return <header
        className={`task-header${backgroundImage ? ' has-image' : ''}`}
        style={{
            backgroundColor,
            backgroundImage: backgroundImage
                ? `url("${backgroundImage}")`
                : undefined,
        }}
    >
        <span className="status">{group?.title}</span>
        <div className="actions">
            {task.style?.backgroundImage && (
                <details className="task-cover-picker">
                    <summary className="task-icon-btn task-cover-trigger" aria-label="Cover" title="Cover">
                        {CoverIcon}
                    </summary>
                    <div className="task-cover-menu">
                        <button className="task-icon-btn" type="button" onClick={onRemoveCover}>Remove cover</button>
                    </div>
                </details>
            )}
            <button className="task-icon-btn" type="button" aria-label="Watch" title="Watch">
                {EyeIcon}
            </button>
            <button className="task-icon-btn" type="button" aria-label="More" title="More">
                {MoreIcon}
            </button>
            <button className="task-icon-btn" type="button" aria-label="Close task details" onClick={onClose}>
                {CloseIcon}
            </button>
        </div>
    </header>
}