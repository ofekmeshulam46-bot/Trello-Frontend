import {
    CloseIcon,
    CoverIcon,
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

            <button className="task-icon-btn" type="button" aria-label="Cover" title="Cover">
                {CoverIcon}
            </button>
            <button className="task-icon-btn" type="button" aria-label="More" title="More">
                {MoreIcon}
            </button>
            <button className="task-icon-btn" type="button" aria-label="Close task details" onClick={onClose}>
                {CloseIcon}
            </button>
        </div>
        {backgroundImage && (
            <button
                className="task-remove-cover-btn"
                type="button"
                onClick={onRemoveCover}
            >
                Remove cover
            </button>
        )}
    </header>
}