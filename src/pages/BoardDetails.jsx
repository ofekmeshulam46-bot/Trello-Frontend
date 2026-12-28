import { useEffect, useState, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useParams } from "react-router"
import { useNavigate } from "react-router-dom"
import {
  getCmdSetBoard,
  loadBoard,
  saveBoard,
  addBoardMember,
  removeBoardMember,
  removeBoard,
} from "../store/actions/board.actions"
import { GroupList } from "../cmps/GroupList"
import { Outlet } from "react-router-dom"
import { StarIcon } from "../assets/icons/main-icons/star-icon.jsx"
import { TrashIcon } from "../assets/icons/task-icons.jsx"
import {
  SOCKET_EVENT_BOARD_UPDATED,
  socketService,
} from "../services/socket.service.js"
import { loadUsers } from "../store/actions/user.actions"
import { BoardFilter } from "../cmps/BoardFilter.jsx"
import { userService } from "../services/user"
import { UserAvatar } from "../cmps/UserAvatar.jsx"
import { LABEL_COLORS } from "../cmps/task/TaskLabels.jsx"
import { getLabelTextColor } from "../services/board/board.colors.js"
import { ChevronLeftIcon } from "../assets/icons/main-icons/main-icons.jsx"
import {
  MenuLabelsEditIcon,
  XIcon,
} from "../assets/icons/BoardDetails/board-details-icons.jsx"
import { Loader } from "../cmps/Loader.jsx"
import { BoardShare } from "../cmps/BoardShare.jsx"
import { BoardActivity } from "../cmps/BoardActivity.jsx"
import { BoardBackgroundPicker } from "../cmps/BoardBackgroundPicker.jsx"
import { getDueDateDifference } from "../services/board/board.dates.js"

export function BoardDetails() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [isDeletingBoard, setIsDeletingBoard] = useState(false)

  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [editedTitle, setEditedTitle] = useState("")
  const [isShareOpen, setIsShareOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isStarSaving, setIsStarSaving] = useState(false)
  const [menuView, setMenuView] = useState("main") // 'main' | 'labels' | 'background'  | 'activity' | 'remove-board'
  const [bgSubView, setBgSubView] = useState(null) // null | 'photos' | 'colors'
  const [isCreatingBoardLabel, setIsCreatingBoardLabel] = useState(false)
  const [editingBoardLabelId, setEditingBoardLabelId] = useState(null)
  const [boardLabelSearch, setBoardLabelSearch] = useState("")
  const [boardLabelTitle, setBoardLabelTitle] = useState("")
  const [boardLabelColor, setBoardLabelColor] = useState("")
  const [boardLabelError, setBoardLabelError] = useState("")
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [filters, setFilters] = useState({
    keyword: "",
    members: [],
    status: [],
    dueDates: [],
    labels: [],
    activity: [],
    collapseEmpty: false,
    matchMode: "any",
  })
  const filterRef = useRef(null)
  const [isConfirmingDeleteBoard, setIsConfirmingDeleteBoard] = useState(false)

  function closeBoardMenu() {
    setIsMenuOpen(false)
    setIsConfirmingDeleteBoard(false)
    setMenuView("main")
    setBgSubView(null)
    setIsCreatingBoardLabel(false)
    setEditingBoardLabelId(null)
    setBoardLabelSearch("")
    setBoardLabelError("")
  }

  useEffect(() => {
    if (!isMenuOpen) return

    function handleOutsideClick(ev) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(ev.target)
      ) {
        closeBoardMenu()
      }
    }

    function handleEscape(ev) {
      if (ev.key === "Escape") {
        closeBoardMenu()
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [isMenuOpen])

  const shareRef = useRef(null)
  const menuContainerRef = useRef(null)
  const cancelTitleEditRef = useRef(false)
  const boardDetailsRef = useRef(null)
  const { boardId } = useParams()
  const board = useSelector((storeState) => storeState.boardModule.board)
  const backgroundImage = board?.style?.backgroundImage?.trim() || ""
  const users = useSelector((storeState) => storeState.userModule.users)

  function getHighResolutionImageUrl(backgroundImage) {
    const imageUrl = backgroundImage.startsWith("url(")
      ? backgroundImage.slice(4, -1).replace(/^['"]|['"]$/g, "")
      : backgroundImage

    const highResolutionUrl = new URL(imageUrl)
    highResolutionUrl.searchParams.set("auto", "format")
    highResolutionUrl.searchParams.set("fit", "crop")
    highResolutionUrl.searchParams.set("w", "1920")
    highResolutionUrl.searchParams.set("q", "90")
    return highResolutionUrl.toString()
  }

  useEffect(() => {
    socketService.on(SOCKET_EVENT_BOARD_UPDATED, (board) => {
      if (board._id !== boardId) return
      console.log("GOT from socket update", board)
      dispatch(getCmdSetBoard(board))
    })

    return () => {
      socketService.off(SOCKET_EVENT_BOARD_UPDATED)
    }
  }, [boardId, dispatch])

  useEffect(() => {
    const boardDetailsEl = boardDetailsRef.current
    if (!boardDetailsEl) return

    boardDetailsEl.style.background = ""
    boardDetailsEl.style.backgroundImage = ""

    if (!backgroundImage || backgroundImage === "https://unsplash.com") return

    if (backgroundImage.startsWith("linear-gradient")) {
      boardDetailsEl.style.background = backgroundImage
      return
    }

    const imageUrl = getHighResolutionImageUrl(backgroundImage)
    boardDetailsEl.style.backgroundImage = `url("${imageUrl}")`
    boardDetailsEl.style.backgroundSize = "cover"
    boardDetailsEl.style.backgroundPosition = "center"
    boardDetailsEl.style.backgroundRepeat = "no-repeat"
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
      if (ev.key === "Escape") {
        setIsShareOpen(false)
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [isShareOpen])

  useEffect(() => {
    loadUsers()
  }, [boardId])

  useEffect(() => {
    if (isShareOpen || isMenuOpen) loadUsers()
  }, [isShareOpen, isMenuOpen])

  useEffect(() => {
    if (!isFilterOpen) return
    function handleOutsideClick(ev) {
      if (filterRef.current && !filterRef.current.contains(ev.target)) {
        setIsFilterOpen(false)
      }
    }
    function handleEscape(ev) {
      if (ev.key === "Escape") setIsFilterOpen(false)
    }
    document.addEventListener("pointerdown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [isFilterOpen])

  const currentUserId = userService.getLoggedinUser()?._id

  if (!board) return <Loader />

  const isStarred = Boolean(board.isStarred)

  async function onToggleStar() {
    if (isStarSaving) return
    setIsStarSaving(true)
    try {
      await saveBoard({
        ...board,
        isStarred: !isStarred,
      })
    } catch (err) {
      console.error("Failed to update starred status:", err)
    } finally {
      setIsStarSaving(false)
    }
  }

  async function onSelectBackground(nextBackground) {
    if (!board?._id) return
    try {
      await saveBoard({
        ...board,
        style: {
          ...(board.style || {}),
          backgroundImage: nextBackground,
        },
      })
    } catch (err) {
      console.error("Failed to update board background:", err)
    }
  }

  async function onCreateBoardLabel({ title, color }) {
    const cleanTitle = (title || "").trim()

    const existingLabels = board.labels || []
    if (
      cleanTitle &&
      existingLabels.some(
        (label) =>
          (label.title || "").trim().toLowerCase() === cleanTitle.toLowerCase(),
      )
    ) {
      setBoardLabelError("A label with this title already exists.")
      return false
    }

    const newId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `label-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

    const nextLabel = {
      id: newId,
      title: cleanTitle,
      ...(color ? { color } : {}),
    }

    try {
      await saveBoard({
        ...board,
        labels: [...existingLabels, nextLabel],
      })
      setBoardLabelError("")
      return true
    } catch (err) {
      console.error("Failed to create board label:", err)
      setBoardLabelError("Unable to create label. Please try again.")
      return false
    }
  }
  function startEditingBoardLabel(label) {
    setEditingBoardLabelId(label.id)
    setIsCreatingBoardLabel(false)
    setBoardLabelTitle(label.title || "")
    setBoardLabelColor(label.color || "")
    setBoardLabelError("")
  }

  async function onUpdateBoardLabel(labelId, { title, color }) {
    const cleanTitle = (title || "").trim()

    const existingLabels = board.labels || []
    if (
      cleanTitle &&
      existingLabels.some(
        (label) =>
          label.id !== labelId &&
          (label.title || "").trim().toLowerCase() === cleanTitle.toLowerCase(),
      )
    ) {
      setBoardLabelError("A label with this title already exists.")
      return false
    }

    const nextLabels = existingLabels.map((label) =>
      label.id === labelId
        ? {
            ...label,
            title: cleanTitle,
            color: color || undefined,
          }
        : label,
    )

    try {
      await saveBoard({
        ...board,
        labels: nextLabels,
      })
      setBoardLabelError("")
      return true
    } catch (err) {
      console.error("Failed to update board label:", err)
      setBoardLabelError("Unable to save label. Please try again.")
      return false
    }
  }

  async function onDeleteBoardLabel(labelId) {
    const existingLabels = board.labels || []
    const nextLabels = existingLabels.filter((label) => label.id !== labelId)

    try {
      await saveBoard({
        ...board,
        labels: nextLabels,
      })
      setEditingBoardLabelId(null)
      setBoardLabelTitle("")
      setBoardLabelColor("")
      setBoardLabelError("")
      return true
    } catch (err) {
      console.error("Failed to delete board label:", err)
      setBoardLabelError("Unable to delete label. Please try again.")
      return false
    }
  }

  async function onAddBoardMember(user) {
    await addBoardMember(boardId, user)
  }

  async function onRemoveBoardMember(userId) {
    await removeBoardMember(boardId, userId)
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
      console.error("Failed to update board title:", err)
      alert("Could not save board title. Please try again.")
    }
  }

  function matchesDueDateOption(task, option) {
    if (option === "none") {
      return !task.dueDate && !task.startDate
    }

    if (!task.dueDate || task.isDone) return false

    const difference = getDueDateDifference(task.dueDate, task.dueTime)
    if (difference === null) return false

    const oneDay = 24 * 60 * 60 * 1000

    switch (option) {
      case "overdue":
        return difference <= 0

      case "day":
        return difference > 0 && difference <= oneDay

      case "week":
        return difference > 0 && difference <= oneDay * 7

      case "month":
        return difference > 0 && difference <= oneDay * 30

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
    .map((group) => ({
      ...group,
      tasks: (group.tasks || []).filter((task) => {
        const title = String(task.title || "").toLowerCase()
        const description = String(task.description || "").toLowerCase()

        const memberIds = task.memberIds || []
        const labelIds = task.labelIds || []

        const matchesMemberName = (board.members || []).some(
          (member) =>
            memberIds.includes(member._id) &&
            (member.fullname || "").toLowerCase().includes(keyword),
        )
        const matchesLabelName = (board.labels || []).some(
          (label) =>
            labelIds.includes(label.id) &&
            (label.title || "").toLowerCase().includes(keyword),
        )
        const matchesKeyword =
          !keyword ||
          title.includes(keyword) ||
          description.includes(keyword) ||
          matchesMemberName ||
          matchesLabelName

        const matchesStatus =
          !filters.status.length ||
          filters.status.includes(task.isDone ? "complete" : "incomplete")

        const matchesMembers =
          !filters.members.length ||
          filters.members.some((member) => {
            if (member === "none") {
              return memberIds.length === 0
            }

            if (member === "me") {
              return Boolean(currentUserId) && memberIds.includes(currentUserId)
            }

            return memberIds.includes(member)
          })

        const matchesLabels =
          !filters.labels.length ||
          filters.labels.some((label) => {
            if (label === "none") {
              return labelIds.length === 0
            }

            return labelIds.includes(label)
          })

        const matchesDueDate =
          !filters.dueDates.length ||
          filters.dueDates.some((option) => matchesDueDateOption(task, option))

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

        return filters.matchMode === "all"
          ? activeMatches.every(Boolean)
          : activeMatches.some(Boolean)
      }),
    }))
    .filter(
      (group) =>
        !isFilterActive || !filters.collapseEmpty || group.tasks.length > 0,
    )

  async function onRemoveBoard() {
    if (!board?._id || isDeletingBoard) return
    setIsDeletingBoard(true)
    try {
      await removeBoard(board._id)
      closeBoardMenu()
      navigate("/boards", { replace: true })
    } catch (err) {
      console.error("Failed to remove board:", err)
    } finally {
      setIsDeletingBoard(false)
    }
  }

  return (
    <section className="board-details" ref={boardDetailsRef}>
      <div className="board-toolbar">
        {/* {isEditingTitle ? ( 
          <input
            type="text"
            value={editedTitle}
            autoFocus
            onChange={(ev) => setEditedTitle(ev.target.value)}
            onBlur={onSaveTitle}
            onKeyDown={(ev) => {
              if (ev.key === "Enter") {
                ev.currentTarget.blur()
              }
              if (ev.key === "Escape") {
                cancelTitleEditRef.current = true
                setIsEditingTitle(false)
                ev.currentTarget.blur()
              }
            }}
          />
        ) : ( */}
        <h1
          onClick={() => {
            //switches to editing mnode when we click the title
            cancelTitleEditRef.current = false
            setEditedTitle(board.title || "")
            setIsEditingTitle(true)
          }}
          style={{ cursor: "pointer" }}
          title="Click to edit board title"
        >
          {board.title || "Untitled board"}
        </h1>
        {/* )} */}
        <div className="board-toolbar-actions" aria-label="Board actions">
          <span className="board-members">
            {(board.members || []).slice(0, 4).map((member, index) => (
              <UserAvatar
                key={member._id || index}
                user={member}
                size={30}
                className="board-member-avatar"
              />
            ))}
          </span>
          <div className="board-filter-container" ref={filterRef}>
            <button
              type="button"
              className={`board-filter-trigger${
                isFilterOpen || isFilterActive ? " active" : ""
              }`}
              aria-label="Filter cards"
              title="Filter cards"
              aria-expanded={isFilterOpen}
              onClick={() => {
                setIsMenuOpen(false)
                setIsFilterOpen((prev) => !prev)
              }}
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
                <span className="board-filter-count">{activeFilterCount}</span>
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
            className={`board-toolbar-star${isStarred ? " starred" : ""}`}
            type="button"
            disabled={isStarSaving}
            onClick={onToggleStar}
            aria-label={isStarred ? "Unstar board" : "Star board"}
            title={isStarred ? "Remove from starred boards" : "Star board"}
            aria-pressed={isStarred}
          >
            {StarIcon}
          </button>
          <div className="board-share-container" ref={shareRef}>
            <button
              className="board-share"
              type="button"
              onClick={() => {
                setIsMenuOpen(false)
                setIsShareOpen((prev) => !prev)
              }}
              aria-expanded={isShareOpen}
              aria-controls="board-share-popover"
            >
              Share
            </button>

            {isShareOpen && (
              <BoardShare
                board={board}
                users={users || []}
                currentUserId={currentUserId}
                onAddMember={onAddBoardMember}
                onRemoveMember={onRemoveBoardMember}
                onClose={() => setIsShareOpen(false)}
              />
            )}
          </div>

          <div className="board-menu-container" ref={menuContainerRef}>
            <button
              type="button"
              className={`board-menu-trigger${isMenuOpen ? " active" : ""}`}
              aria-label="Show board menu"
              title="Menu"
              aria-expanded={isMenuOpen}
              aria-controls="board-menu-drawer"
              onClick={() => {
                setIsShareOpen(false)
                setIsFilterOpen(false)
                setIsMenuOpen((prev) => !prev)
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <circle cx="5" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="19" cy="12" r="2" />
              </svg>
            </button>

            {isMenuOpen && (
              <aside
                id="board-menu-drawer"
                className="board-menu-drawer"
                role="dialog"
                aria-label="Board menu"
              >
                <div className="board-menu-header">
                  {menuView !== "main" && (
                    <button
                      type="button"
                      className="board-menu-back"
                      aria-label={
                        menuView === "background" && bgSubView
                          ? "Back to background"
                          : isCreatingBoardLabel || editingBoardLabelId
                            ? "Back to labels"
                            : "Back to menu"
                      }
                      onClick={() => {
                        if (menuView === "background" && bgSubView) {
                          setBgSubView(null)
                        } else if (
                          isCreatingBoardLabel ||
                          editingBoardLabelId
                        ) {
                          setIsCreatingBoardLabel(false)
                          setEditingBoardLabelId(null)
                          setBoardLabelTitle("")
                          setBoardLabelColor("")
                          setBoardLabelError("")
                        } else {
                          setMenuView("main")
                          setBgSubView(null)
                          setBoardLabelError("")
                        }
                      }}
                    >
                      {ChevronLeftIcon}
                    </button>
                  )}

                  <h2>
                    {menuView === "background"
                      ? bgSubView === "photos"
                        ? "Photos"
                        : bgSubView === "colors"
                          ? "Colors"
                          : "Change background"
                      : menuView === "labels"
                        ? isCreatingBoardLabel
                          ? "Create label"
                          : editingBoardLabelId
                            ? "Edit label"
                            : "Labels"
                        : menuView === "activity"
                          ? "Activity"
                          : "Menu"}
                  </h2>

                  <button
                    type="button"
                    className="board-menu-close"
                    aria-label="Close menu"
                    onClick={closeBoardMenu}
                  >
                    {XIcon}
                  </button>
                </div>

                <div className="board-menu-body">
                  {menuView === "main" ? (
                    <>
                      <div className="board-menu-row">
                        <button
                          type="button"
                          className="board-menu-item"
                          onClick={() => {
                            closeBoardMenu()
                            setIsShareOpen(true)
                          }}
                        >
                          <span className="board-menu-icon" aria-hidden="true">
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                              <circle cx="8.5" cy="7" r="4" />
                              <line x1="19" y1="8" x2="19" y2="14" />
                              <line x1="16" y1="11" x2="22" y2="11" />
                            </svg>
                          </span>
                          <span>Share</span>
                        </button>

                        <span className="board-menu-avatars">
                          {(board.members || [])
                            .slice(0, 4)
                            .map((member, idx) => (
                              <UserAvatar
                                key={member._id || idx}
                                user={member}
                                size={28}
                                className="board-member sm"
                              />
                            ))}
                        </span>
                      </div>

                      <button
                        type="button"
                        className={`board-menu-item${!isStarred ? " is-unstarred" : ""}`}
                        disabled={isStarSaving}
                        onClick={onToggleStar}
                      >
                        <span
                          className="board-menu-icon star"
                          aria-hidden="true"
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinejoin="round"
                          >
                            <polygon
                              className="star-polygon"
                              points="12 2.5 14.95 8.48 21.55 9.44 16.77 14.1 17.9 20.68 12 17.57 6.1 20.68 7.23 14.1 2.45 9.44 9.05 8.48 12 2.5"
                            />
                          </svg>
                        </span>
                        <span>{isStarred ? "Unstar" : "Star"}</span>
                      </button>

                      <hr className="board-menu-divider" />

                      <button
                        type="button"
                        className="board-menu-item"
                        onClick={() => {
                          setMenuView("background")
                          setBgSubView(null)
                        }}
                      >
                        <span className="board-menu-icon" aria-hidden="true">
                          <span className="board-menu-bg-swatch" />
                        </span>
                        <span>Change background</span>
                      </button>

                      <button
                        type="button"
                        className="board-menu-item"
                        onClick={() => {
                          setMenuView("labels")
                          setIsCreatingBoardLabel(false)
                          setEditingBoardLabelId(null)
                          setBoardLabelError("")
                        }}
                      >
                        <span className="board-menu-icon" aria-hidden="true">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12.5 3H5a2 2 0 0 0-2 2v7.5a2 2 0 0 0 .59 1.41l7.5 7.5a2 2 0 0 0 2.82 0l6.09-6.09a2 2 0 0 0 0-2.82l-7.5-7.5A2 2 0 0 0 12.5 3Z" />
                            <circle
                              cx="7.5"
                              cy="7.5"
                              r="1.25"
                              fill="currentColor"
                              stroke="none"
                            />
                          </svg>
                        </span>
                        <span>Labels</span>
                      </button>

                      <button
                        type="button"
                        className="board-menu-item"
                        onClick={() => setMenuView("activity")}
                      >
                        <span className="board-menu-icon" aria-hidden="true">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                            <path d="M3 3v5h5" />
                            <polyline points="12 7 12 12 15.5 14" />
                          </svg>
                        </span>
                        <span>Activity</span>
                      </button>

                      <button
                        type="button"
                        className="board-menu-item board-menu-item-remove-board"
                        disabled={isDeletingBoard}
                        onClick={() =>
                          setIsConfirmingDeleteBoard((prev) => !prev)
                        }
                      >
                        <span className="board-menu-icon" aria-hidden="true">
                          {TrashIcon}
                        </span>
                        <span>Remove board</span>
                      </button>

                      {isConfirmingDeleteBoard && (
                        <section
                          className="board-menu-delete-confirm"
                          role="dialog"
                          aria-label="Delete board confirmation"
                        >
                          <h4>Delete board?</h4>
                          <p>
                            Deleting this board is permanent and cannot be
                            undone.
                          </p>

                          <div className="delete-board-buttons-container">
                            <button
                              type="button"
                              disabled={isDeletingBoard}
                              onClick={onRemoveBoard}
                            >
                              {isDeletingBoard ? "Deleting..." : "Delete"}
                            </button>

                            <button
                              type="button"
                              disabled={isDeletingBoard}
                              onClick={() => setIsConfirmingDeleteBoard(false)}
                            >
                              Cancel
                            </button>
                          </div>
                        </section>
                      )}
                    </>
                  ) : menuView === "background" ? (
                    <BoardBackgroundPicker
                      subView={bgSubView}
                      onSelectSubView={setBgSubView}
                      currentBackground={backgroundImage}
                      onSelectBackground={onSelectBackground}
                    />
                  ) : menuView === "activity" ? (
                    <BoardActivity activities={board.activities || []} />
                  ) : isCreatingBoardLabel || editingBoardLabelId ? (
                    <form
                      className="board-menu-label-form"
                      onSubmit={async (ev) => {
                        ev.preventDefault()
                        const ok = editingBoardLabelId
                          ? await onUpdateBoardLabel(editingBoardLabelId, {
                              title: boardLabelTitle,
                              color: boardLabelColor || undefined,
                            })
                          : await onCreateBoardLabel({
                              title: boardLabelTitle,
                              color: boardLabelColor || undefined,
                            })
                        if (ok) {
                          setBoardLabelTitle("")
                          setBoardLabelColor("")
                          setIsCreatingBoardLabel(false)
                          setEditingBoardLabelId(null)
                        }
                      }}
                    >
                      <div className="board-menu-label-preview-box">
                        <span
                          className="board-menu-label-pill"
                          style={{
                            backgroundColor: boardLabelColor || "#dfe1e6",
                            color: getLabelTextColor(
                              boardLabelColor || "#dfe1e6",
                            ),
                          }}
                        >
                          {boardLabelTitle.trim() || "Label preview"}
                        </span>
                      </div>

                      <label
                        className="board-menu-label-field-label"
                        htmlFor="board-new-label-title"
                      >
                        Title
                      </label>
                      <input
                        id="board-new-label-title"
                        className="board-menu-label-input"
                        type="text"
                        maxLength="40"
                        value={boardLabelTitle}
                        onChange={(ev) => {
                          setBoardLabelTitle(ev.target.value)
                          setBoardLabelError("")
                        }}
                        autoFocus
                      />

                      <span className="board-menu-label-field-label">
                        Select a color
                      </span>
                      <div
                        className="board-menu-label-colors"
                        role="group"
                        aria-label="Label color"
                      >
                        {LABEL_COLORS.map((color) => (
                          <button
                            key={color}
                            type="button"
                            className={`board-menu-label-color-btn${
                              boardLabelColor === color ? " selected" : ""
                            }`}
                            aria-label={`Select ${color} label color`}
                            aria-pressed={boardLabelColor === color}
                            style={{ backgroundColor: color }}
                            onClick={() => setBoardLabelColor(color)}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        className="board-menu-label-secondary-btn"
                        disabled={!boardLabelColor}
                        onClick={() => setBoardLabelColor("")}
                      >
                        Remove color
                      </button>

                      <hr className="board-menu-divider" />

                      {boardLabelError && (
                        <p className="board-menu-label-error" role="alert">
                          {boardLabelError}
                        </p>
                      )}

                      <div className="board-menu-label-form-actions">
                        <button
                          type="submit"
                          className="board-menu-label-primary-btn"
                        >
                          {editingBoardLabelId ? "Save" : "Create"}
                        </button>

                        {editingBoardLabelId && (
                          <button
                            type="button"
                            className="board-menu-label-danger-btn"
                            onClick={() =>
                              onDeleteBoardLabel(editingBoardLabelId)
                            }
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </form>
                  ) : (
                    <div className="board-menu-labels-view">
                      <input
                        type="search"
                        className="board-menu-label-search"
                        placeholder="Search labels..."
                        aria-label="Search labels"
                        value={boardLabelSearch}
                        onChange={(ev) => setBoardLabelSearch(ev.target.value)}
                      />

                      <div className="board-menu-labels-heading">Labels</div>

                      <div className="board-menu-labels-list">
                        {(() => {
                          const term = boardLabelSearch.trim().toLowerCase()
                          const visibleLabels = (board.labels || []).filter(
                            (label) =>
                              !term ||
                              (label.title || "").toLowerCase().includes(term),
                          )

                          if (visibleLabels.length === 0) {
                            return (
                              <p className="board-menu-labels-empty">
                                {(board.labels || []).length === 0
                                  ? "No labels created yet."
                                  : "No labels found."}
                              </p>
                            )
                          }

                          return visibleLabels.map((label, idx) => (
                            <div
                              key={label.id || idx}
                              className="board-menu-label-row"
                            >
                              <span
                                className="board-menu-label-pill"
                                style={{
                                  backgroundColor: label.color || "#dfe1e6",
                                  color: getLabelTextColor(
                                    label.color || "#dfe1e6",
                                  ),
                                }}
                              >
                                {label.title}
                              </span>
                              <button
                                type="button"
                                className="board-menu-label-edit-btn"
                                aria-label={`Edit label ${label.title}`}
                                onClick={() => startEditingBoardLabel(label)}
                              >
                                {MenuLabelsEditIcon}
                              </button>
                            </div>
                          ))
                        })()}
                      </div>

                      <button
                        type="button"
                        className="board-menu-label-outline-btn"
                        onClick={() => {
                          setEditingBoardLabelId(null)
                          setIsCreatingBoardLabel(true)
                          setBoardLabelTitle("")
                          setBoardLabelColor("")
                          setBoardLabelError("")
                        }}
                      >
                        Create a new label
                      </button>
                    </div>
                  )}
                </div>
              </aside>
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
  )
}
