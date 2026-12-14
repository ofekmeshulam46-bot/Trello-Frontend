import { useState } from 'react'
import { AttachmentIcon, CoverIcon, ChevronDownIcon, ChevronRightIcon } from '../../assets/icons/task-icons.jsx'

export function TaskAttachments({
    attachments = [],
    coverUrl = '',
    onRemoveAttachment,
    onOpenUpload,
    onSetCover
}) {

    const [openMenuId, setOpenMenuId] = useState('')
    const [isExpanded, setIsExpanded] = useState(true)

    if (!attachments.length) return null

    return (
        <section className="task-attachments-section" aria-labelledby="task-attachments-heading">
            <header className="task-attachments-header">
                <h2 className="task-attachments-heading" id="task-attachments-heading">
                    <button
                        className="task-description-toggle"
                        type="button"
                        aria-label={isExpanded ? 'Collapse attachments' : 'Expand attachments'}
                        aria-expanded={isExpanded}
                        onClick={() => setIsExpanded(expanded => !expanded)}
                    >
                        {isExpanded ? (
                            <>
                                <span className="task-description-toggle-default">{AttachmentIcon}</span>
                                <span className="task-description-toggle-hover">{ChevronDownIcon}</span>
                            </>
                        ) : ChevronRightIcon}
                    </button>
                    Attachments
                </h2>
                {isExpanded && onOpenUpload && (
                    <button className="task-attachments-add" type="button" onClick={onOpenUpload}>
                        Add
                    </button>
                )}
            </header>

            <div className="task-attachments-list task-description-content" hidden={!isExpanded}>
                <h3>Files</h3>
                <ul>
                    {attachments.map((item, idx) => {
                        const attachment = typeof item === 'string'
                            ? { url: item }
                            : item
                        const url = attachment.url || attachment.secure_url || ''
                        const name = _getAttachmentName(attachment, url)
                        const attachmentId = `${attachment.id || attachment.publicId || url || 'attachment'}-${idx}`
                        const isImage = attachment.resourceType === 'image'
                            || attachment.resource_type === 'image'
                            || attachment.type?.startsWith('image/')
                            || /\.(avif|gif|jpe?g|png|svg|webp)(?:$|[?#])/i.test(url)
                        const extension = attachment.format
                            || (name.includes('.') ? name.split('.').pop() : 'FILE')

                        return (
                            <li className="task-attachments-item" key={attachmentId}>
                                <div className="task-attachments-file">
                                    {isImage
                                        ? <img className="task-attachments-thumbnail" src={url} alt="" />
                                        : <span className="task-attachments-thumbnail task-attachments-file-type" aria-hidden="true">
                                            {(extension || 'FILE').toUpperCase()}
                                        </span>}
                                    <div className="task-attachments-details">
                                        <a
                                            className="task-attachments-name"
                                            href={url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {name}
                                        </a>
                                        {(attachment.createdAt || attachment.created_at || (coverUrl && coverUrl === url)) && (
                                            <div className="task-attachments-meta">
                                                {(attachment.createdAt || attachment.created_at) && (
                                                    <time className="task-attachments-date">
                                                        Added {_formatAddedAt(attachment.createdAt || attachment.created_at)}
                                                    </time>
                                                )}
                                                {coverUrl && coverUrl === url && (
                                                    <span className="task-attachments-cover">
                                                        <span aria-hidden="true">{CoverIcon}</span>
                                                        Cover
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="task-attachments-actions">
                                    <a
                                        className="task-attachments-action"
                                        href={url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`Open ${name} in a new tab`}
                                        title="Open attachment"
                                    >
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M14 4h6v6" />
                                            <path d="M20 4 10 14" />
                                            <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
                                        </svg>
                                    </a>
                                    <div className="task-attachments-menu-anchor">
                                        <button
                                            className="task-attachments-action task-attachments-menu-button"
                                            type="button"
                                            onClick={() => setOpenMenuId(openMenuId === attachmentId ? '' : attachmentId)}
                                            aria-label={`More actions for ${name}`}
                                            aria-expanded={openMenuId === attachmentId}
                                            title="More attachment actions"
                                        >
                                            <span aria-hidden="true">⋯</span>
                                        </button>
                                        {openMenuId === attachmentId && (
                                            <div className="task-popover task-attachments-menu" role="menu">
                                                {isImage && url && onSetCover && (
                                                    <button
                                                        type="button"
                                                        role="menuitem"
                                                        onClick={async () => {
                                                            const wasSaved = await onSetCover(
                                                                coverUrl === url ? '' : url
                                                            )
                                                            if (wasSaved) setOpenMenuId('')
                                                        }}
                                                    >
                                                        {coverUrl === url ? 'Remove cover' : 'Make cover'}
                                                    </button>
                                                )}
                                                {onRemoveAttachment && (
                                                    <button
                                                        className="task-attachments-remove"
                                                        type="button"
                                                        role="menuitem"
                                                        onClick={async () => {
                                                            const wasRemoved = await onRemoveAttachment(idx)
                                                            if (wasRemoved) setOpenMenuId('')
                                                        }}
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </li>
                        )
                    })}
                </ul>
            </div>
        </section>
    )
}

function _getAttachmentName(attachment, url) {
    const originalName = attachment.originalName || attachment.original_filename || attachment.name
    if (originalName) {
        const format = attachment.format
        if (format && !originalName.toLowerCase().endsWith(`.${format.toLowerCase()}`)) {
            return `${originalName}.${format}`
        }
        return originalName
    }

    try {
        return decodeURIComponent(new URL(url).pathname.split('/').pop()) || 'Attachment'
    } catch {
        return 'Attachment'
    }
}

function _formatAddedAt(createdAt) {
    const date = new Date(createdAt)
    if (Number.isNaN(date.getTime())) return ''

    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    })
}
