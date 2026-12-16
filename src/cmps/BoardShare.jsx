import { useState } from 'react'
import { UserAvatar } from './UserAvatar.jsx'
import '../assets/styles/cmps/board/BoardShare.css'

export function BoardShare({
    board,
    users = [],
    currentUserId,
    onAddMember,
    onRemoveMember,
    onClose
}) {
    const [searchText, setSearchText] = useState('')
    const [selectedUser, setSelectedUser] = useState(null)
    const [openMenuId, setOpenMenuId] = useState(null)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')

    const members = board.members || []
    const ownerId = board.createdBy?._id || board.owner?._id
    const searchTerm = searchText.trim().toLowerCase()

    const availableUsers = users.filter(user =>
        !members.some(member => member._id === user._id)
    )

    const matchingUsers = availableUsers.filter(user =>
        (user.fullname || '').toLowerCase().includes(searchTerm) ||
        (user.username || '').toLowerCase().includes(searchTerm)
    )

    async function handleShare() {
        if (!selectedUser || isSaving) return

        setIsSaving(true)
        setError('')

        try {
            await onAddMember(selectedUser)
            setSelectedUser(null)
            setSearchText('')
        } catch (err) {
            setError('Unable to add member. Please try again.')
        } finally {
            setIsSaving(false)
        }
    }

    async function handleRemove(memberId) {
        if (memberId === ownerId || isSaving) return

        setIsSaving(true)
        setError('')

        try {
            await onRemoveMember(memberId)
            setOpenMenuId(null)
        } catch (err) {
            setError('Unable to remove member. Please try again.')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section
            id="board-share-popover"
            className="board-share-panel"
            role="dialog"
            aria-label="Share board"
        >
            <header className="board-share-panel-header">
                <h3>Share board</h3>

                <button
                    type="button"
                    className="board-share-close"
                    onClick={onClose}
                    aria-label="Close share"
                >
                    ×
                </button>
            </header>

            <div className="board-share-search-row">
                <div className="board-share-search-wrapper">
                    <input
                        type="text"
                        placeholder="Name or username"
                        value={searchText}
                        aria-label="Search users"
                        onChange={ev => {
                            setSearchText(ev.target.value)
                            setSelectedUser(null)
                            setOpenMenuId(null)
                            setError('')
                        }}
                        onFocus={() => setOpenMenuId(null)}
                        autoComplete="off"
                    />

                    {searchTerm && !selectedUser && (
                        <div className="board-share-search-results">
                            {matchingUsers.length ? (
                                matchingUsers.map(user => (
                                    <button
                                        type="button"
                                        key={user._id}
                                        className="board-share-search-result"
                                        onClick={() => {
                                            setSelectedUser(user)
                                            setSearchText(user.fullname)
                                        }}
                                    >
                                        <UserAvatar user={user} size={32} />

                                        <div className="board-share-user-info">
                                            <span>{user.fullname}</span>

                                            {user.username && (
                                                <small>@{user.username}</small>
                                            )}
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <p className="board-share-empty">
                                    No available users found.
                                </p>
                            )}
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    className="board-share-submit"
                    disabled={!selectedUser || isSaving}
                    onClick={handleShare}
                >
                    {isSaving && selectedUser ? 'Adding...' : 'Share'}
                </button>
            </div>

            {error && (
                <p className="board-share-error" role="alert">
                    {error}
                </p>
            )}

            <div className="board-share-tabs">
                <div className="board-share-active-tab">
                    Board members
                    <span className="board-share-count">
                        {members.length}
                    </span>
                </div>
            </div>

            <div className="board-share-member-list">
                {members.length ? members.map(member => {
                    const isOwner = member._id === ownerId
                    const isCurrentUser = member._id === currentUserId

                    const user = users.find(
                        user => user._id === member._id
                    ) || member

                    return (
                        <div
                            className="board-share-member-row"
                            key={member._id}
                        >
                            <UserAvatar user={user} size={36} />

                            <div className="board-share-user-info">
                                <span>
                                    {user.fullname}
                                    {isCurrentUser && ' (you)'}
                                </span>

                                <small>
                                    {user.username && `@${user.username} · `}
                                    {isOwner ? 'Board owner' : 'Board member'}
                                </small>
                            </div>

                            <div className="board-share-role-wrapper">
                                <button
                                    type="button"
                                    className="board-share-role"
                                    disabled={isOwner || isSaving}
                                    aria-expanded={openMenuId === member._id}
                                    onClick={() => setOpenMenuId(
                                        openMenuId === member._id
                                            ? null
                                            : member._id
                                    )}
                                >
                                    {isOwner ? 'Owner' : 'Member'}

                                    {!isOwner && (
                                        <img
                                            src="/img/chevron-down.svg"
                                            className="board-share-chevron"
                                            alt=""
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>

                                {!isOwner && openMenuId === member._id && (
                                    <div className="board-share-role-menu">
                                        <button
                                            type="button"
                                            disabled={isSaving}
                                            onClick={() => handleRemove(member._id)}
                                        >
                                            Remove member
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                }) : (
                    <p className="board-share-empty">
                        No board members yet.
                    </p>
                )}
            </div>
        </section>
    )
}