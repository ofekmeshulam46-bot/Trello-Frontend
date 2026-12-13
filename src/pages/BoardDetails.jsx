import { useEffect, useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router'
import { getCmdSetBoard, loadBoard, saveBoard, addBoardMember, removeBoardMember } from '../store/actions/board.actions'
import { GroupList } from '../cmps/GroupList'
import { Outlet } from 'react-router-dom'
import { StarIcon } from '../assets/icons/main-icons/star-icon.jsx'
import { SOCKET_EVENT_REVIEW_ADDED } from '../services/socket.service.js'
import { loadUsers } from '../store/actions/user.actions'

export function BoardDetails() {
    const dispatch = useDispatch()

    const [isEditingTitle, setIsEditingTitle] = useState(false)
    const [editedTitle, setEditedTitle] = useState('')
    const [isShareOpen, setIsShareOpen] = useState(false)
    const shareRef = useRef(null)
    const cancelTitleEditRef = useRef(false)
    const boardDetailsRef = useRef(null)
    const { boardId } = useParams()
    const board = useSelector(storeState => storeState.boardModule.board)
    const backgroundImage = board?.style?.backgroundImage?.trim() || ''
    const users = useSelector(storeState => storeState.userModule.users)

    function getHighResolutionImageUrl(backgroundImage) {
        const imageUrl = backgroundImage.startsWith('url(')
            ? backgroundImage.slice(4, -1).replace(/^['"]|['"]$/g, '')
            : backgroundImage

        const highResolutionUrl = new URL(imageUrl)
        highResolutionUrl.searchParams.set('auto', 'format')
        highResolutionUrl.searchParams.set('fit', 'crop')
        highResolutionUrl.searchParams.set('w', '1920')
        highResolutionUrl.searchParams.set('q', '90')
        return highResolutionUrl.toString()
    }

    useEffect(() => {
        
        socketService.on(SOCKET_EVENT_REVIEW_ADDED, board => {
            if (board._id !== boardId) return
            console.log('GOT from socket update', board)
            dispatch(getCmdSetBoard(board))
        })

        return () => {
            socketService.off(SOCKET_EVENT_REVIEW_ADDED)
        }
    },[boardId, dispatch])

    useEffect(() => {
        const boardDetailsEl = boardDetailsRef.current
        if (!boardDetailsEl) return

        boardDetailsEl.style.background = ''
        boardDetailsEl.style.backgroundImage = ''

        if (!backgroundImage || backgroundImage === 'https://unsplash.com') return

        if (backgroundImage.startsWith('linear-gradient')) {
            boardDetailsEl.style.background = backgroundImage
            return
        }

        const imageUrl = getHighResolutionImageUrl(backgroundImage)
        boardDetailsEl.style.backgroundImage = `url("${imageUrl}")`
        boardDetailsEl.style.backgroundSize = 'cover'
        boardDetailsEl.style.backgroundPosition = 'center'
        boardDetailsEl.style.backgroundRepeat = 'no-repeat'

    }, [backgroundImage])

    useEffect(() => {
        loadBoard(boardId)
    }, [boardId])
    useEffect(() => {
        if (!isShareOpen) return

        function handleOutsideClick(ev) {
            if (shareRef.current && !shareRef.current.contains(ev.target)) {
                setIsShareOpen(false)
            }
        }

        function handleEscape(ev) {
            if (ev.key === 'Escape') {
                setIsShareOpen(false)
            }
        }

        document.addEventListener('pointerdown', handleOutsideClick)
        document.addEventListener('keydown', handleEscape)

        return () => {
            document.removeEventListener('pointerdown', handleOutsideClick)
            document.removeEventListener('keydown', handleEscape)
        }
    }, [isShareOpen])

    useEffect(() => {
        if (isShareOpen) loadUsers()
    }, [isShareOpen])

    if (!board) return <p>Loading board...</p>

    const availableUsers = (users || []).filter(user =>
        !(board.members || []).some(member => member._id === user._id)
    )

    async function onAddBoardMember(user) {
        try {
            await addBoardMember(boardId, user)
        } catch (err) {
            console.error('Cannot add board member', err)
        }
    }

    async function onRemoveBoardMember(userId) {
        try {
            await removeBoardMember(boardId, userId)
        } catch (err) {
            console.error('Cannot remove board member', err)
        }
    }

    async function onSaveTitle() {
        if (cancelTitleEditRef.current) {
            cancelTitleEditRef.current = false
            return
        }
        const newTitle = editedTitle.trim()

        setIsEditingTitle(false)

        // don't save empty/unchanged titles
        if (!newTitle || newTitle === board.title) return

        try {
            await saveBoard({ ...board, title: newTitle })
        } catch (err) {
            console.error('Failed to update board title:', err)
            alert('Could not save board title. Please try again.')
        }
    }
    const groups = board.groups

    return <section className="board-details" ref={boardDetailsRef}>
        <div className="board-toolbar">
            {isEditingTitle ? (                      //checks if we are editing title
                <input
                    type="text"
                    value={editedTitle}
                    autoFocus
                    onChange={(ev) => setEditedTitle(ev.target.value)}
                    onBlur={onSaveTitle}
                    onKeyDown={(ev) => {
                        if (ev.key === 'Enter') {
                            ev.currentTarget.blur()
                        }
                        if (ev.key === 'Escape') {
                            cancelTitleEditRef.current = true
                            setIsEditingTitle(false)
                            ev.currentTarget.blur()
                        }
                    }}
                />
            ) : (
                <h1
                    onClick={() => {                //switches to editing mnode when we click the title
                        cancelTitleEditRef.current = false
                        setEditedTitle(board.title || '')
                        setIsEditingTitle(true)
                    }}
                    style={{ cursor: 'pointer' }}
                    title="Click to edit board title"
                >
                    {board.title || 'Untitled board'}
                </h1>
            )}
            <div className="board-toolbar-actions" aria-label="Board actions">
                <span className="board-members">
                    {(board.members || []).slice(0, 4).map((member, index) =>
                        <span className="board-member" key={member._id || index} title={member.fullname}>
                            {member.fullname?.charAt(0).toUpperCase() || '?'}
                        </span>
                    )}
                </span>
                <button
                    className={`board-toolbar-star${board.isStarred ? ' starred' : ''}`}
                    type="button"
                    onClick={async () => {
                        try {
                            await saveBoard({
                                ...board,
                                isStarred: !board.isStarred
                            })
                        } catch (err) {
                            console.error('Failed to update starred status:', err)
                        }
                    }}
                    aria-label={board.isStarred ? 'Unstar board' : 'Star board'}
                    title={board.isStarred ? 'Remove from starred boards' : 'Star board'}
                    aria-pressed={board.isStarred === true}
                >
                    {StarIcon}
                </button>
                <div className="board-share-container" ref={shareRef}>
                    <button
                        className="board-share"
                        type="button"
                        onClick={() => setIsShareOpen(prev => !prev)}
                        aria-expanded={isShareOpen}
                        aria-controls="board-share-popover"
                    >
                        Share
                    </button>

                    {isShareOpen && (
                        <div
                            id="board-share-popover"
                            className="board-share-popover"
                        >
                            <div className="board-share-header">
                                <h3>Board members</h3>
                                <button
                                    type="button"
                                    onClick={() => setIsShareOpen(false)}
                                    aria-label="Close share popover"
                                >
                                    ×
                                </button>
                            </div>

                            <div className="board-share-available-users">
                                {availableUsers.map(user => (
                                    <button
                                        key={user._id}
                                        type="button"
                                        onClick={() => onAddBoardMember(user)}
                                    >
                                        {user.fullname}
                                    </button>
                                ))}
                            </div>

                            <div className="board-share-members">
                                {(board.members || []).length > 0 ? (
                                    board.members.map(member => (
                                        <div
                                            className="board-share-member"
                                            key={member._id}
                                        >
                                            <span className="board-share-avatar">
                                                {member.fullname?.charAt(0).toUpperCase() || '?'}
                                            </span>
                                            <span>{member.fullname}</span>
                                            <button
                                                type="button"
                                                onClick={() => onRemoveBoardMember(member._id)}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <p>No board members yet.</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
        <GroupList
            groups={groups || []}
            labels={board.labels || []}
            boardId={board._id} />
        {/* <pre>{JSON.stringify(board, null, 2)}</pre> */}
        <Outlet />
    </section>
}