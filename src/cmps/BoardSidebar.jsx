import { NavLink } from "react-router-dom"

import {
  BoardsIcon,
  HomeIcon,
} from "../assets/icons/BoardIndex/board-index-icons.jsx"

export function BoardSidebar() {
  return (
    <aside className="board-sidebar">
      <nav className="sidebar-nav" aria-label="Workspace navigation">
        <NavLink
          className={({ isActive }) =>
            `sidebar-nav-item${isActive ? " active" : ""}`
          }
          to="/boards"
        >
          {BoardsIcon}
          <span>Boards</span>
        </NavLink>
        <NavLink
          className={({ isActive }) =>
            `sidebar-nav-item${isActive ? " active" : ""}`
          }
          to="/"
          end
        >
          {HomeIcon}
          <span>Home</span>
        </NavLink>
      </nav>

      <div className="sidebar-workspaces">
        <h4>Workspaces</h4>
        <div className="sidebar-workspace">
          <span className="sidebar-workspace-logo">T</span>
          <span>Boardly Workspace</span>
        </div>
      </div>
    </aside>
  )
}
