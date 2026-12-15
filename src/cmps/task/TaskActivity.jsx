import { useState } from "react"
import { CommentIcon } from "../../assets/icons/task-icons.jsx"
import { UserAvatar } from '../UserAvatar.jsx'

export function TaskActivity({ activityItems = [], onAddComment, saveError }) {
    const [comment, setComment] = useState('')
    const [showActivity, setShowActivity] = useState(true)

    const visibleItems = showActivity
        ? activityItems
        : activityItems.filter(item => item.type === 'comment')

    async function onSubmitComment(ev) {
        ev.preventDefault()
        const text = comment.trim()
        if (!text) return

        const wasSaved = await onAddComment(text)
        if (wasSaved) setComment('')
    }

    function formatDate(date) {
        if (!date) return ''
        const parsedDate = new Date(date)
        return Number.isNaN(parsedDate.getTime())
            ? ''
            : parsedDate.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
    }

    return (
        <>
            <div className="sidebar-header">
                <h2><span aria-hidden="true">{CommentIcon}</span>Comments and activity</h2>
                <button
                    className="task-activity-toggle"
                    type="button"
                    onClick={() => setShowActivity(prev => !prev)}
                >
                    {showActivity ? 'Hide details' : 'Show details'}
                </button>
            </div>
            <form className="comment-input-container" onSubmit={onSubmitComment}>
                <textarea
                    aria-label="Write a comment"
                    placeholder="Write a comment..."
                    value={comment}
                    onChange={ev => setComment(ev.target.value)}
                    onKeyDown={ev => {
                        if (ev.key === 'Enter' && !ev.shiftKey) {
                            ev.preventDefault()
                            ev.currentTarget.form?.requestSubmit()
                        }
                    }}
                    rows="1"
                />
                {comment.trim() && <button type="submit">Save</button>}
            </form>
            <div className="activity-feed">
                {visibleItems.map(item => (
                    <article className="task-activity-entry" key={item.id}>
                        <UserAvatar
                            user={item.byMember}
                            size={32}
                        />
                        <div>
                            <p>
                                <strong>{item.byMember?.fullname || 'A member'}</strong> {item.txt}
                            </p>
                            <time>{formatDate(item.createdAt)}</time>
                            {item.imageUrl && (
                                <img
                                    className="task-activity-image"
                                    src={item.imageUrl}
                                    alt="Attached image"
                                    loading="lazy"
                                />
                            )}
                        </div>
                    </article>
                ))}
                {!visibleItems.length && (
                    <p className="task-activity-empty">
                        Activity and comments will appear here.
                    </p>
                )}
            </div>
            {saveError && <p className="task-save-error" role="alert">{saveError}</p>}
        </>
    )
}
