import { Link, useLocation, useNavigate } from 'react-router-dom'
import boardBrand from '../assets/icons/main-icons/board-brand.svg'
import boardBrandLight from '../assets/icons/main-icons/board-brand-light.svg'
import searchIcon from '../assets/icons/main-icons/search.svg'
import { useState, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { boardService } from '../services/board/index.js'
import { BoardSidebar } from './BoardSidebar.jsx'

export function AppHeader() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isBoardsPage = pathname === '/' || pathname === '/boards'
  const [searchText, setSearchText] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const searchRef = useRef(null)
  const mobileMenuRef = useRef(null)
  const loggedInUser = useSelector(
    state => state.userModule.user
  )


  useEffect(() => {
    const keyword = searchText.trim().toLowerCase()
    let isCancelled = false

    setSearchResults([])

    if (!keyword || !isSearchOpen) return


    const timeoutId = setTimeout(async () => {
      try {
        const boards = await boardService.query({ txt: '' })

        console.log('Search: Boards received:', boards.length)

        const results = []

        for (const board of boards) {
          const boardTitle = String(board.title || '')

          if (boardTitle.toLowerCase().includes(keyword)) {
            results.push({
              type: 'board',
              id: board._id,
              title: boardTitle,
              boardId: board._id,
            })
          }

          for (const group of board.groups || []) {
            for (const task of group.tasks || []) {
              const title = String(task.title || '')
              const description = String(
                task.description || ''
              )

              if (
                title.toLowerCase().includes(keyword) ||
                description.toLowerCase().includes(keyword)
              ) {
                results.push({
                  type: 'card',
                  id: task.id,
                  title,
                  boardId: board._id,
                  boardTitle,
                  groupTitle: group.title,
                })
              }
            }
          }
        }

        console.log('Search: Matching results:', results)

        if (!isCancelled) {
          setSearchResults(results)
        }
      } catch (err) {
        console.error('Search failed:', err)

        if (!isCancelled) {
          setSearchResults([])
        }
      }
    }, 250)

    return () => {
      isCancelled = true
      clearTimeout(timeoutId)
    }
  }, [searchText, isSearchOpen])



  useEffect(() => {
    function onClickOutside(ev) {
    if (
        searchRef.current &&
        !searchRef.current.contains(ev.target)
    ) {
        setIsSearchOpen(false)
    }

    if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(ev.target)
    ) {
        mobileMenuRef.current.open = false
    }
}

    function onKeyDown(ev) {
      if (ev.key === 'Escape') {
        setIsSearchOpen(false)

        if(mobileMenuRef.current) {
          mobileMenuRef.current.open = false
        }
      }
    }

    document.addEventListener('pointerdown', onClickOutside)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('pointerdown', onClickOutside)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])


  function onSelectSearchResult(result) {
    setIsSearchOpen(false)
    setSearchText('')
    setSearchResults([])

    if (result.type === 'board') {
      navigate(`/board/${result.boardId}`)
    } else {
      navigate(`/board/${result.boardId}/task/${result.id}`)
    }
  }




  function onCreateBoard() {
    navigate('/boards', {
      state: { openCreateBoard: true },
    })
  }

  return (
    <header className={`app-header board-topbar${isBoardsPage ? ' boards-page-header' : ' board-page-header'}`}>
      <details className="mobile-app-menu" ref={mobileMenuRef}>
        <summary aria-label="Open navigation">
          <svg width="20" height="20" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="4" width="6" height="6" rx="1" />
            <rect x="14" y="4" width="6" height="6" rx="1" />
            <rect x="4" y="14" width="6" height="6" rx="1" />
            <rect x="14" y="14" width="6" height="6" rx="1" />
          </svg>
        </summary>

        <div
          className="mobile-app-menu-panel"
          onClick={ev => {
            if (ev.target.closest('a')) {
              mobileMenuRef.current.open = false
            }
          }}
        >
          <BoardSidebar />
        </div>
      </details>

      <Link className="board-brand" to="/boards" aria-label="Go to boards">
        <img
          src={isBoardsPage ? boardBrand : boardBrandLight}
          alt="Trello"
        />
      </Link>
      <div className="board-search" ref={searchRef}>
        <img
          className="search-icon"
          src={searchIcon}
          alt=""
          aria-hidden="true"
        />


        {isSearchOpen && searchText.trim() && (
          <div className="global-search-results">

            {searchResults.length === 0 && (
              <div className="global-search-empty">
                No matching results
              </div>
            )}

            {['board', 'card'].map(type => {
              const results = searchResults.filter(
                result => result.type === type
              )

              if (!results.length) return null

              return (
                <section key={type} className="global-search-section">

                  <h4>
                    {type === 'board' ? 'Boards' : 'Cards'}
                  </h4>

                  {results.map(result => (
                    <button
                      key={`${result.boardId}-${result.id}`}
                      type="button"
                      className="global-search-result"
                      onClick={() => onSelectSearchResult(result)}
                    >
                      <span className="global-search-result-icon">
                        {type === 'board' ? '▥' : '▤'}
                      </span>

                      <span className="global-search-result-info">
                        <span className="global-search-result-title">
                          {result.title}
                        </span>

                        {type === 'card' && (
                          <span className="global-search-result-subtitle">
                            {result.boardTitle} · {result.groupTitle}
                          </span>
                        )}
                      </span>
                    </button>
                  ))}
                </section>
              )
            })}
          </div>
        )}




        <input
          className="search-text"
          type="search"
          placeholder="Search"
          aria-label="Search boards and cards"
          value={searchText}
          onChange={ev => setSearchText(ev.target.value)}
          onFocus={() => setIsSearchOpen(true)}
        />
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
