import { UserAvatar } from './UserAvatar.jsx'

export function BoardActivity({ activities = [] }) {
    const sortedActivities = [...activities]
        .sort((a, b) => b.createdAt - a.createdAt)

    return (
        <div className="board-activity-feed">
            {sortedActivities.map(item => (
                <article className="board-activity-entry" key={item.id}>
                    <UserAvatar user={item.byMember} size={32} />
                    <div>
                        <p>
                            <strong>{item.byMember?.fullname || 'A member'}</strong> {item.txt}
                        </p>
                        <time>
                            {new Date(item.createdAt).toLocaleString()}
                        </time>
                    </div>
                </article>
            ))}
            {!sortedActivities.length && (
                <p>No activity yet.</p>
            )}
        </div>
    )
}