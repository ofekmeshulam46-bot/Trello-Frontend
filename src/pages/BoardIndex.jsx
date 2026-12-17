import { useEffect, useState, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useLocation, useNavigate } from "react-router-dom"

import { BoardList } from "../cmps/BoardList.jsx"
import { BoardEdit } from "../cmps/BoardEdit.jsx"
import { BoardSidebar } from "../cmps/BoardSidebar.jsx"
import { StarIcon } from "../assets/icons/main-icons/star-icon.jsx"

import { showSuccessMsg, showErrorMsg } from "../services/event-bus.service.js"
import { boardService } from "../services/board/index.js"
import {
  getCmdRemoveBoard,
  loadBoards,
  removeBoard,
  saveBoard,
} from "../store/actions/board.actions.js"
import {
  SOCKET_EVENT_REVIEW_REMOVED,
  socketService,
} from "../services/socket.service.js"

export function BoardIndex() {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const boards = useSelector((storeState) => storeState.boardModule.boards)
  const [createBoardToEdit, setCreateBoardToEdit] = useState(null)
  const [starredBoardToEdit, setStarredBoardToEdit] = useState(null)
  const [workspaceBoardToEdit, setWorkspaceBoardToEdit] = useState(null)
  const [createModalPosition, setCreateModalPosition] = useState(null)
  const createTriggerRef = useRef(null)
  const starredBoards = boards.filter((board) => board.isStarred === true)
  

  useEffect(() => {
    loadBoards()
  }, [])

  useEffect(() => {
    socketService.on(SOCKET_EVENT_REVIEW_REMOVED, (boardId) => {
      console.log("GOT from socket", boardId)
      dispatch(getCmdRemoveBoard(boardId))
    })
    if (!location.state?.openCreateBoard) return

    const createButton = document.querySelector(".app-header .board-create")
    if (!createButton) {
      console.error(
        "Cannot open create board modal: Create button was not found",
      )
      navigate(location.pathname, { replace: true, state: null })
      return
    }

    createTriggerRef.current = createButton
    const rect = createButton.getBoundingClientRect()
    const zoom =
      Number.parseFloat(
        window.getComputedStyle(document.documentElement).zoom,
      ) || 1
    setStarredBoardToEdit(null)
    setWorkspaceBoardToEdit(null)

    if (createBoardToEdit && createModalPosition) {
      setCreateBoardToEdit(null)
      setCreateModalPosition(null)
    } else {
      setCreateModalPosition({
        left: rect.left / zoom,
        top: rect.bottom / zoom,
      })
      setCreateBoardToEdit(boardService.getEmptyBoard())
    }

    navigate(location.pathname, { replace: true, state: null })

    return () => {
      socketService.off(SOCKET_EVENT_REVIEW_REMOVED)
    }
  }, [location.pathname, location.state, navigate])

  async function onRemoveBoard(boardId, boardTitle) {
    try {
      await removeBoard(boardId)
      showSuccessMsg(`Board "${boardTitle}" has been removed `)
    } catch (err) {
      console.log("Cannot remove board", err)
      showErrorMsg("Cannot remove board")
    }
  }

  function onAddBoard() {
    setStarredBoardToEdit(null)
    setWorkspaceBoardToEdit(null)
    setCreateModalPosition(null)
    setCreateBoardToEdit(boardService.getEmptyBoard())
  }

  function onEditBoard(board, source) {
    const boardToClone = structuredClone(board)
    setCreateBoardToEdit(null)
    if (source === "starred") {
      setWorkspaceBoardToEdit(null)
      setStarredBoardToEdit(boardToClone)
      return
    }
    setStarredBoardToEdit(null)
    setWorkspaceBoardToEdit(boardToClone)
  }

  async function onSaveBoard(board) {
    try {
      const savedBoard = await saveBoard(board)
      showSuccessMsg(
        board._id
          ? `Board "${savedBoard.title}" has been updated`
          : `Board "${savedBoard.title}" has been added`,
      )
      setStarredBoardToEdit(null)
      setWorkspaceBoardToEdit(null)
      setCreateBoardToEdit(null)
      setCreateModalPosition(null)
    } catch (err) {
      console.log("Cannot save board", err)
      showErrorMsg("Cannot save board")
    }
  }

  async function onToggleStar(board) {
    const isStarred = board.isStarred === true ? false : true
    const boardToUpdate = {
      ...structuredClone(board),
      isStarred,
    }

    try {
      await saveBoard(boardToUpdate)
    } catch (err) {
      console.log("Cannot update starred board", err)
      showErrorMsg("Cannot update board")
    }
  }

  console.log("BoardIndex boards:", boards)

  return (
    <section className="board-index board-sidebar-layout">
      <BoardSidebar />

      <main className="board-main">
        {starredBoards.length > 0 && (
          <section className="board-section starred-boards-section">
            <h3 className="starred-boards-title">
              <span className="board-section-icon" aria-hidden="true">
                {StarIcon}
              </span>
              <span className="starred-boards-label">Starred boards</span>
            </h3>
            <BoardList
              boards={starredBoards}
              onRemoveBoard={onRemoveBoard}
              onEditBoard={onEditBoard}
              onAddBoard={onAddBoard}
              onToggleStar={onToggleStar}
              showCreateBoard={false}
              showBoardActions={true}
              boardToEdit={starredBoardToEdit}
              listSource="starred"
              onSaveBoard={onSaveBoard}
              onCancelEdit={() => {
                setStarredBoardToEdit(null)
              }}
            />
          </section>
        )}
        <div className="workspace-group">
          <h3 className="workspace-title">YOUR WORKSPACES</h3>
          <section className="board-section workspace-boards-section">
            <div className="workspace-header">
              <span className="workspace-logo" aria-hidden="true">
                T
              </span>
              <h3 className="workspace-name">Boardly Workspace</h3>
            </div>
            <BoardList
              boards={boards}
              onRemoveBoard={onRemoveBoard}
              onEditBoard={onEditBoard}
              onAddBoard={onAddBoard}
              onToggleStar={onToggleStar}
              boardToEdit={
                createBoardToEdit && !createModalPosition
                  ? createBoardToEdit
                  : workspaceBoardToEdit
              }
              listSource="workspace"
              onSaveBoard={onSaveBoard}
              onCancelEdit={() => {
                setCreateBoardToEdit(null)
                setWorkspaceBoardToEdit(null)
              }}
            />
          </section>
        </div>
      </main>
      {createBoardToEdit && createModalPosition && (
        <BoardEdit
          boardToEdit={createBoardToEdit}
          onSaveBoard={onSaveBoard}
          onCancelEdit={() => {
            setCreateBoardToEdit(null)
            setCreateModalPosition(null)
          }}
          position={createModalPosition}
          triggerRef={createTriggerRef}
          isCreateModal
        />
      )}
    </section>
  )
}
