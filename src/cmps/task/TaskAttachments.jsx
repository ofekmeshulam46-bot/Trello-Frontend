import { AttachmentIcon } from '../../assets/icons/task-icons.jsx'

export function TaskAttachments({ attachments = [], onRemoveAttachment, onOpenUpload }) {
    if (!attachments.length) return null

    return (
        <section className="task-attachments-section" aria-labelledby="task-attachments-heading">
            <header className="task-attachments-header">
                <h2 className="task-attachments-heading" id="task-attachments-heading">
                    <span aria-hidden="true">{AttachmentIcon}</span>
                    Attachments
                </h2>
                {onOpenUpload && (
                    <button className="task-attachments-add" type="button" onClick={onOpenUpload}>
                        Add
                    </button>
                )}
            </header>

            <div className="task-attachments-list">
                <h3>Files</h3>
                <ul>
                    {attachments.map((attachment, idx) => {
                        const name = _getAttachmentName(attachment)
                        const isImage = attachment.resourceType === 'image'
                            || attachment.type?.startsWith('image/')
                        const attachmentKey = attachment.id || attachment.publicId || attachment.url || idx

                        return (
                            <li className="task-attachments-item" key={attachmentKey}>
                                <div className="task-attachments-file">
                                    {isImage
                                        ? <img className="task-attachments-thumbnail" src={attachment.url} alt="" />
                                        : <span className="task-attachments-thumbnail task-attachments-file-type" aria-hidden="true">
                                            {(attachment.format || 'FILE').toUpperCase()}
                                        </span>}
                                    <div className="task-attachments-details">
                                        <a
                                            className="task-attachments-name"
                                            href={attachment.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {name}
                                        </a>
                                        {attachment.createdAt && (
                                            <time className="task-attachments-date">
                                                Added {_formatAddedAt(attachment.createdAt)}
                                            </time>
                                        )}
                                    </div>
                                </div>

                                <div className="task-attachments-actions">
                                    <a
                                        className="task-attachments-action"
                                        href={attachment.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`Open ${name} in a new tab`}
                                        title="Open attachment"
                                    >
                                        <span aria-hidden="true">↗</span>
                                    </a>
                                    {onRemoveAttachment && (
                                        <button
                                            className="task-attachments-action"
                                            type="button"
                                            onClick={() => onRemoveAttachment(attachment.id || attachment.publicId)}
                                            aria-label={`Remove ${name}`}
                                            title="Remove attachment"
                                        >
                                            <span aria-hidden="true">⋯</span>
                                        </button>
                                    )}
                                </div>
                            </li>
                        )
                    })}
                </ul>
            </div>
        </section>
    )
}

function _getAttachmentName(attachment) {
    const originalName = attachment.originalName || attachment.name
    if (originalName) {
        const format = attachment.format
        if (format && !originalName.toLowerCase().endsWith(`.${format.toLowerCase()}`)) {
            return `${originalName}.${format}`
        }
        return originalName
    }

    try {
        return decodeURIComponent(new URL(attachment.url).pathname.split('/').pop()) || 'Attachment'
    } catch {
        return 'Attachment'
    }
}

function _formatAddedAt(createdAt) {
    const elapsedMinutes = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000)
    if (!Number.isFinite(elapsedMinutes) || elapsedMinutes < 0) return ''
    if (elapsedMinutes < 1) return 'just now'
    if (elapsedMinutes < 60) return `${elapsedMinutes} minute${elapsedMinutes === 1 ? '' : 's'} ago`

    const elapsedHours = Math.floor(elapsedMinutes / 60)
    if (elapsedHours < 24) return `${elapsedHours} hour${elapsedHours === 1 ? '' : 's'} ago`

    const elapsedDays = Math.floor(elapsedHours / 24)
    return `${elapsedDays} day${elapsedDays === 1 ? '' : 's'} ago`
}
