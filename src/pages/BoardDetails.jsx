import { useEffect, useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router'
import { getCmdSetBoard, loadBoard, saveBoard, addBoardMember, removeBoardMember } from '../store/actions/board.actions'
import { GroupList } from '../cmps/GroupList'
import { Outlet } from 'react-router-dom'
import { StarIcon } from '../assets/icons/main-icons/star-icon.jsx'
import { SOCKET_EVENT_REVIEW_ADDED, socketService } from '../services/socket.service.js'
import { loadUsers } from '../store/actions/user.actions'
import { BoardFilter } from '../cmps/BoardFilter.jsx'
import { userService } from '../services/user'
import { UserAvatar } from '../cmps/UserAvatar.jsx'

export function BoardDetails() {
    const dispatch = useDispatch()

    const [isEditingTitle, setIsEditingTitle] = useState(false)
    const [editedTitle, setEditedTitle] = useState('')
    const [isShareOpen, setIsShareOpen] = useState(false)
    const [isFilterOpen, setIsFilterOpen] = useState(false)
    const [filters, setFilters] = useState({
        keyword: '',
        members: [],
        status: [],
        dueDates: [],
        labels: [],
        activity: [],
        collapseEmpty: false,
        matchMode: 'any'
    })
    const filterRef = useRef(null)



    useEffect(() => {
        if (!isFilterOpen) return

        function handleOutsideClick(ev) {
            if (
                filterRef.current &&
                !filterRef.current.contains(ev.target)
            ) {
                setIsFilterOpen(false)
            }
        }

        function handleEscape(ev) {
            if (ev.key === 'Escape') {
                setIsFilterOpen(false)
            }
        }

        document.addEventListener(
            'pointerdown',
            handleOutsideClick
        )

        document.addEventListener(
            'keydown',
            handleEscape
        )

        return () => {
            document.removeEventListener(
                'pointerdown',
                handleOutsideClick
            )

            document.removeEventListener(
                'keydown',
                handleEscape
            )
        }
    }, [isFilterOpen])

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
    }, [boardId, dispatch])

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
        loadUsers()
    }, [boardId])

    const currentUserId = userService.getLoggedinUser()?._id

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

    function matchesDueDateOption(task, option) {
        const now = new Date()

        if (option === 'none') {
            return !task.dueDate && !task.startDate
        }

        if (!task.dueDate || task.isDone) {
            return false
        }

        const dueDate = new Date(task.dueDate)

        if (Number.isNaN(dueDate.getTime())) {
            return false
        }

        const difference = dueDate.getTime() - now.getTime()

        const oneDay = 24 * 60 * 60 * 1000

        switch (option) {
            case 'overdue':
                return difference < 0

            case 'day':
                return difference >= 0 &&
                    difference <= oneDay

            case 'week':
                return difference >= 0 &&
                    difference <= oneDay * 7

            case 'month':
                return difference >= 0 &&
                    difference <= oneDay * 30

            default:
                return false
        }
    }

    const keyword = filters.keyword.trim().toLowerCase()

    const activeFilterCount =
        (keyword ? 1 : 0) +
        filters.status.length +
        filters.members.length +
        filters.labels.length +
        filters.dueDates.length

    const isFilterActive = activeFilterCount > 0

    const groups = (board.groups || [])
        .map(group => ({
            ...group,
            tasks: (group.tasks || []).filter(task => {

                const title = String(task.title || '').toLowerCase()
                const description = String(task.description || '').toLowerCase()

                const memberIds = task.memberIds || []
                const labelIds = task.labelIds || []

                const matchesMemberName = (board.members || []).some(member =>
                    memberIds.includes(member._id) &&
                    (member.fullname || '').toLowerCase().includes(keyword)
                )

                const matchesLabelName = (board.labels || []).some(label =>
                    labelIds.includes(label.id) &&
                    (label.title || '').toLowerCase().includes(keyword)
                )

                const matchesKeyword =
                    !keyword ||
                    title.includes(keyword) ||
                    description.includes(keyword) ||
                    matchesMemberName ||
                    matchesLabelName

                const matchesStatus =
                    !filters.status.length ||
                    filters.status.includes(
                        task.isDone ? 'complete' : 'incomplete'
                    )

                const matchesMembers =
                    !filters.members.length ||
                    filters.members.some(member => {
                        if (member === 'none') {
                            return memberIds.length === 0
                        }

                        if (member === 'me') {
                            return Boolean(currentUserId) &&
                                memberIds.includes(currentUserId)
                        }

                        return memberIds.includes(member)
                    })

                const matchesLabels =
                    !filters.labels.length ||
                    filters.labels.some(label => {
                        if (label === 'none') {
                            return labelIds.length === 0
                        }

                        return labelIds.includes(label)
                    })

                const matchesDueDate =
                    !filters.dueDates.length ||
                    filters.dueDates.some(option =>
                        matchesDueDateOption(task, option)
                    )


                const activeMatches = []

                if (keyword) {
                    activeMatches.push(matchesKeyword)
                }

                if (filters.status.length) {
                    activeMatches.push(matchesStatus)
                }

                if (filters.members.length) {
                    activeMatches.push(matchesMembers)
                }

                if (filters.labels.length) {
                    activeMatches.push(matchesLabels)
                }

                if (filters.dueDates.length) {
                    activeMatches.push(matchesDueDate)
                }

                if (!activeMatches.length) {
                    return true
                }

                return filters.matchMode === 'all'
                    ? activeMatches.every(Boolean)
                    : activeMatches.some(Boolean)

            })
        }))
        .filter(group =>
            !isFilterActive ||
            !filters.collapseEmpty ||
            group.tasks.length > 0
        )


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
                    {(board.members || []).slice(0, 4).map(member => (
                        <UserAvatar
                            key={member._id}
                            user={member}
                            size={30}
                            className="board-member-avatar"
                        />
                    ))}
                </span>
                <div className="board-filter-container" ref={filterRef}>

                    <button
                        type="button"
                        className={`board-filter-trigger${isFilterOpen || isFilterActive ? ' active' : ''
                            }`}
                        aria-label="Filter cards"
                        title="Filter cards"
                        aria-expanded={isFilterOpen}
                        onClick={() => setIsFilterOpen(prev => !prev)}
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <path d="M4 6h16" />
                            <path d="M7 12h10" />
                            <path d="M10 18h4" />
                        </svg>
                        {isFilterActive && (
                            <span className="board-filter-count">
                                {activeFilterCount}
                            </span>
                        )}
                    </button>

                    {isFilterOpen && (
                        <BoardFilter
                            filters={filters}
                            onChange={setFilters}
                            onClose={() => setIsFilterOpen(false)}
                            members={board.members || []}
                            labels={board.labels || []}
                            currentUserId={currentUserId}
                        />
                    )}

                </div>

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
                                        <UserAvatar user={user} size={30} />
                                        <span>{user.fullname}</span>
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
                                            <UserAvatar user={member} size={32} />
                                            <span>{member.fullname}</span>
                                            {String(member._id) !== String(board.createdBy?._id) && (
                                                <button
                                                    type="button"
                                                    onClick={() => onRemoveBoardMember(member._id)}
                                                >
                                                    Remove
                                                </button>
                                            )}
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
            boardId={board._id}
            isFilterActive={isFilterActive}
        />
        {/* <pre>{JSON.stringify(board, null, 2)}</pre> */}
        <Outlet />
    </section>
}