import { Link, useLocation, useNavigate } from 'react-router-dom'
import boardBrand from '../assets/icons/main-icons/board-brand.svg'
import boardBrandLight from '../assets/icons/main-icons/board-brand-light.svg'
import searchIcon from '../assets/icons/main-icons/search.svg'

export function AppHeader() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isBoardsPage = pathname === '/' || pathname === '/boards'

  function onCreateBoard() {
    navigate('/boards', {
      state: { openCreateBoard: true },
    })
  }

  return (
    <header className={`app-header board-topbar${isBoardsPage ? ' boards-page-header' : ' board-page-header'}`}>
      <Link className="board-brand" to="/boards" aria-label="Go to boards">
        <img
          src={isBoardsPage ? boardBrand : boardBrandLight}
          alt="Trello"
        />
      </Link>
      <div className="board-search" aria-label="Search">
        <img className="search-icon" src={searchIcon} alt="" aria-hidden="true" />
        <span className="search-text">Search</span>
      </div>
      <div className="board-header-actions">
        <button
          className="board-create"
          type="button"
          onClick={onCreateBoard}
        >
          Create
        </button>
      </div>
    </header>
  )
}
