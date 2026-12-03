import { BoardPreview } from './BoardPreview.jsx'
import { BoardEdit } from './BoardEdit.jsx'
import EditPenIcon from '../assets/icons/edit-pen.svg'
import EmptyCircleIcon from '../assets/icons/BoardIndex/empty-circle.svg'
import TrashCanIcon from '../assets/icons/trash-can.svg'
import PropTypes from 'prop-types'

export function BoardList({
  boards,
  onRemoveBoard,
  onEditBoard,
  onAddBoard,
  onToggleStar,
  showCreateBoard = true,
  showBoardActions = true,
  listClassName = '',
  boardToEdit,
  listSource,
  onSaveBoard,
  onCancelEdit,
}) {
  return (
    <ul className={`board-list ${listClassName}`.trim()}>
      {boards.map((board) => (
          <li className="board-card" key={board._id}>
          <BoardPreview board={board} onToggleStar={onToggleStar} />
          {showBoardActions && (
            <div className="board-actions">
              <button
                className="board-remove"
                type="button"
                onClick={() => onRemoveBoard(board._id, board.title)}
                aria-label={`Remove ${board.title}`}
              >
                <img className="board-remove-icon" src={TrashCanIcon} alt="" aria-hidden="true" />
              </button>
            </div>
          )}
          {showBoardActions && (
            <button
              className="board-edit"
              type="button"
              onClick={() => onEditBoard(board, listSource)}
              aria-label={`Edit ${board.title}`}
            >
              <span className="board-edit-icon" aria-hidden="true">
                <img className="board-edit-circle" src={EmptyCircleIcon} alt="" />
                <img className="board-edit-pen" src={EditPenIcon} alt="" />
              </span>
            </button>
          )}
          {boardToEdit && boardToEdit._id === board._id && (
            <BoardEdit
              boardToEdit={boardToEdit}
              onSaveBoard={onSaveBoard}
              onCancelEdit={onCancelEdit}
              isCreateModal
            />
          )}
        </li>
      ))}
      {showCreateBoard && (
        <li className="create-board-wrapper">
          <button
            className="create-board-card"
            type="button"
            onClick={onAddBoard}
          >
            Create new board
          </button>
          {boardToEdit && !boardToEdit._id && (
            <BoardEdit
              boardToEdit={boardToEdit}
              onSaveBoard={onSaveBoard}
              onCancelEdit={onCancelEdit}
            />
          )}
        </li>
      )}
    </ul>
  )
}

BoardList.propTypes = {
  boards: PropTypes.arrayOf(PropTypes.shape({
    _id: PropTypes.string.isRequired,
  })).isRequired,
  onRemoveBoard: PropTypes.func.isRequired,
  onEditBoard: PropTypes.func.isRequired,
  onAddBoard: PropTypes.func.isRequired,
  onToggleStar: PropTypes.func.isRequired,
  showCreateBoard: PropTypes.bool,
  showBoardActions: PropTypes.bool,
  listClassName: PropTypes.string,
  boardToEdit: PropTypes.object,
  listSource: PropTypes.oneOf(['starred', 'workspace']),
  onSaveBoard: PropTypes.func,
  onCancelEdit: PropTypes.func,
}
