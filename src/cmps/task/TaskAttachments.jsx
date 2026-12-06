export function TaskAttachments({ 
    attachments = [], 
    onRemoveAttachment, 
    onOpenUpload }) {
 
    if (!attachments.length) return null

    return (
        <section className="task-attachments-section">
            <div className="section-header">
                <h3>Attachments</h3>
                {onOpenUpload && (
                    <button type="button" onClick={onOpenUpload}>
                        Add
                    </button>
                )}
            </div>

            <div className="attachments-list">
                {attachments.map(att => (
                    <div key={att.id || att.publicId} className="attachment-item">
                        {att.resourceType === 'image' ? (
                            <img
                                src={att.url}
                                alt={att.originalName}
                                style={{ maxWidth: '160px', borderRadius: '4px' }}
                            />
                        ) : (
                            <a href={att.url} target="_blank" rel="noreferrer">
                                📄 {att.originalName}.{att.format}
                            </a>
                        )}

                        <div className="attachment-actions">
                            <span>{att.originalName}</span>
                            {onRemoveAttachment && (
                                <button
                                    type="button"
                                    onClick={() => onRemoveAttachment(att.id)}
                                >
                                    Delete
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}
