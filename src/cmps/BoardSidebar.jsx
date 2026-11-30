import { NavLink } from 'react-router-dom'

import {
    BoardsIcon,
    ChevronDownIcon,
    HomeIcon,
} from '../assets/icons/BoardIndex/board-icons.jsx'

export function BoardSidebar() {
    return (
        <aside className="board-sidebar">
            <nav className="sidebar-nav" aria-label="Workspace navigation">
                <NavLink
                    className={({ isActive }) => `sidebar-nav-item${isActive ? ' active' : ''}`}
                    to="/boards"
                >
                    {BoardsIcon}
                    <span>Boards</span>
                </NavLink>
                <NavLink
                    className={({ isActive }) => `sidebar-nav-item${isActive ? ' active' : ''}`}
                    to="/"
                    end
                >
                    {HomeIcon}
                    <span>Home</span>
                </NavLink>
            </nav>

            <div className="sidebar-workspaces">
                <h4>Workspaces</h4>
                <button className="sidebar-workspace" type="button">
                    <span className="sidebar-workspace-logo">T</span>
                    <span>Trello Workspace</span>
                    {ChevronDownIcon}
                </button>
            </div>
        </aside>
    )
}
