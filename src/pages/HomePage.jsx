import { Link } from 'react-router-dom'
import { BoardSidebar } from '../cmps/BoardSidebar.jsx'
import { demoBoards } from '../services/board/board.demo.data.js'

const featuredBoards = demoBoards
    .filter((board) => board.groups.some((group) => group.tasks.length > 0))
    .slice(0, 3)
const previewBoard = demoBoards[0]
const sourceGroup = previewBoard.groups[0]
const destinationGroup = previewBoard.groups[1]
const previewTask = sourceGroup.tasks[0]
const previewChecklist = previewTask.checklists[0]
const previewTaskLabels = previewBoard.labels.filter((label) => previewTask.labelIds.includes(label.id))
const previewTaskComment = previewTask.comments[0]

function _getBoardCoverUrl(board) {
    const backgroundImage = board.style?.backgroundImage || ''
    const match = backgroundImage.match(/^url\(["']?(.+?)["']?\)$/)
    return match ? match[1] : backgroundImage
}

function HomeBoardToolbar() {
    return (
        <div className="home-shot-board-toolbar">
            <h4 dir="auto">{previewBoard.title}</h4>
            <div className="home-shot-toolbar-actions">
                <div className="home-shot-toolbar-members" role="group" aria-label="Board members">
                    <span title="Omer">OM</span>
                    <span title="Eli">E</span>
                    <span title="Aya">AY</span>
                    <span title="Member 1">1</span>
                </div>
                <span className="home-shot-toolbar-share">Share</span>
            </div>
        </div>
    )
}

export function HomePage() {
    return (
        <section className="home">
            <BoardSidebar />
            <main className="home-main">
                <div className="home-content">
                    <h1>Welcome to our Trello workspace</h1>
                    <p className="home-introduction">
                        This Trello-inspired workspace brings work, hobbies, and personal projects together.
                        Organize ideas into boards, lists, and tasks, track next steps, and keep everything
                        clear in one place.
                    </p>

                    <div className="home-feature-grid">
                        <article className="home-feature">
                            <span className="home-feature-number">01</span>
                            <h2>Organize boards</h2>
                            <p>Create, edit, and star boards to keep your important projects within reach.</p>
                        </article>
                        <article className="home-feature">
                            <span className="home-feature-number">02</span>
                            <h2>Manage tasks</h2>
                            <p>Break projects into lists and tasks with details that keep every next step clear.</p>
                        </article>
                        <article className="home-feature">
                            <span className="home-feature-number">03</span>
                            <h2>Simple Rearrangement</h2>
                            <p>Drag and drop groups and tasks to easily rearrange your workspace.
                                Move tasks between lists,<br />
                                reorder groups, and organize your projects just the way you like.</p>
                        </article>
                    </div>

                    <section className="home-explore-section" aria-label="Explore boards">
                        <Link className="home-boards-link home-explore-link" to="/boards">
                            Explore our boards
                        </Link>
                    </section>

                    <section className="home-showcase" aria-labelledby="home-showcase-title">
                        <div className="home-showcase-heading">
                            <h2 id="home-showcase-title">A workspace for every project</h2>
                            <p>Start with a board, shape it with groups, and give every task the details it needs.</p>
                        </div>

                        <div className="home-guide-steps">
                            <article className="home-guide-step">
                                <div className="home-guide-copy">
                                    <span className="home-guide-step-label">01 / CREATE A BOARD</span>
                                    <h3>Give every project its own home</h3>
                                    <p>Choose a cover, name your board, and create a space for a project, a team, or anything you want to keep organized.</p>
                                </div>
                                <div className="home-guide-visual home-ui-shot home-board-creation" aria-label="Board workspace with the create board form open">
                                    <div className="home-shot-topbar">
                                        <span className="home-shot-brand">T</span>
                                        <span className="home-shot-search">Search</span>
                                        <span className="home-shot-create">+ Create</span>
                                    </div>
                                    <div className="home-board-index-shot">
                                        <aside className="home-shot-sidebar">
                                            <strong>Workspace</strong>
                                            <span className="active">Boards</span>
                                            <span>Home</span>
                                            <strong>Workspaces</strong>
                                            <span className="home-shot-sidebar-workspace">T&nbsp; Trello Workspace</span>
                                        </aside>
                                        <div className="home-shot-board-list">
                                            <section className="home-shot-starred-section">
                                                <strong>☆ &nbsp;Starred Boards</strong>
                                                <div className="home-shot-board-cards">
                                                    {featuredBoards.slice(0, 2).map((board) => (
                                                        <article className="home-shot-board-card" key={`starred-${board._id}`}>
                                                            <img src={_getBoardCoverUrl(board)} alt="" />
                                                            <span dir="auto">{board.title}</span>
                                                        </article>
                                                    ))}
                                                </div>
                                            </section>
                                            <section className="home-shot-workspace-section">
                                                <span className="home-shot-eyebrow">YOUR WORKSPACES</span>
                                                <div className="home-shot-workspace-heading">
                                                    <span>T</span>
                                                    <strong>Trello Workspace</strong>
                                                </div>
                                                <div className="home-shot-board-cards">
                                                    {featuredBoards.slice(0, 1).map((board) => (
                                                        <article className="home-shot-board-card" key={`workspace-${board._id}`}>
                                                            <img src={_getBoardCoverUrl(board)} alt="" />
                                                            <span dir="auto">{board.title}</span>
                                                        </article>
                                                    ))}
                                                    <div className="home-shot-board-card home-shot-board-new">Create new board</div>
                                                </div>
                                            </section>
                                        </div>
                                        <div className="home-board-create-modal">
                                            <header>
                                                <strong>Create board</strong>
                                                <span aria-hidden="true">×</span>
                                            </header>
                                            <div className="home-shot-cover-preview">
                                                <img src={_getBoardCoverUrl(featuredBoards[0])} alt="" />
                                                <span dir="auto">{featuredBoards[0].title}</span>
                                            </div>
                                            <span className="home-shot-form-label">Background</span>
                                            <div className="home-shot-background-options">
                                                {featuredBoards.map((board, index) => (
                                                    <img
                                                        className={index === 0 ? 'selected' : ''}
                                                        src={_getBoardCoverUrl(board)}
                                                        alt=""
                                                        key={board._id}
                                                    />
                                                ))}
                                                <span className="home-shot-color-swatch" />
                                                <span className="home-shot-color-swatch alternate" />
                                            </div>
                                            <label className="home-shot-form-label" htmlFor="home-board-title">Board title</label>
                                            <input id="home-board-title" value={featuredBoards[0].title} readOnly />
                                            <span className="home-shot-submit">Create</span>
                                        </div>
                                    </div>
                                </div>
                            </article>

                            <article className="home-guide-step">
                                <div className="home-guide-copy">
                                    <span className="home-guide-step-label">02 / CREATE LISTS</span>
                                    <h3>Build the stages of your board</h3>
                                    <p>Add lists for ideas, work in progress, and completed tasks. Give each list a title, then move them around as your project takes shape.</p>
                                </div>
                                <div className="home-guide-visual home-ui-shot home-list-creation-shot" aria-label="Board with the create list form open">
                                    <HomeBoardToolbar />
                                    <div className="home-shot-lists">
                                        {previewBoard.groups.slice(0, 2).map((group) => (
                                            <section className="home-shot-list" key={group.id} dir="auto">
                                                <header><strong>{group.title}</strong><span>•••</span></header>
                                                {group.tasks.slice(0, 1).map((task) => (
                                                    <article className="home-shot-task-card" key={task.id}>{task.title}</article>
                                                ))}
                                                <span className="home-shot-add-card">+ Add a card</span>
                                            </section>
                                        ))}
                                        <form className="home-shot-create-list">
                                            <span className="home-shot-create-list-title">Create list</span>
                                            <div>Enter list title...</div>
                                            <footer><span>Add list</span><span>×</span></footer>
                                        </form>
                                    </div>
                                </div>
                            </article>

                            <article className="home-guide-step">
                                <div className="home-guide-copy">
                                    <span className="home-guide-step-label">03 / CREATE TASKS</span>
                                    <h3>Turn each stage into clear tasks</h3>
                                    <p>Open a list, enter a task title, and add a card. Tasks stay grouped with the work they belong to, ready for details whenever you need them.</p>
                                </div>
                                <div className="home-guide-visual home-ui-shot home-task-creation-shot" aria-label="Board lists with add card controls">
                                    <HomeBoardToolbar />
                                    <div className="home-shot-lists home-shot-task-board">
                                        {previewBoard.groups.slice(0, 3).map((group) => (
                                            <section className="home-shot-list" key={group.id} dir="auto">
                                                <header><strong>{group.title}</strong><span>•••</span></header>
                                                {group.tasks.slice(0, 2).map((task) => (
                                                    <article className="home-shot-task-card" key={task.id}>{task.title}</article>
                                                ))}
                                                <span className="home-shot-add-card">+ Add a card</span>
                                            </section>
                                        ))}
                                    </div>
                                </div>
                            </article>

                            <article className="home-guide-step">
                                <div className="home-guide-copy">
                                    <span className="home-guide-step-label">04 / REARRANGE WORK</span>
                                    <h3>Move tasks as plans change</h3>
                                    <p>Give each task a clear next step. Drag a task into another group when its status changes, or reorder cards to keep the most important work in view.</p>
                                </div>
                                <div className="home-guide-visual home-rearrange-visual" aria-label="Example of dragging a task between board lists">
                                    <HomeBoardToolbar />
                                    <div className="home-rearrange-column" dir="auto">
                                        <h4>{sourceGroup.title}</h4>
                                        <article className="home-rearrange-task is-drag-origin">
                                            <span className="home-task-labels">
                                                {previewTaskLabels.map((label, index) => (
                                                    <span className={`home-task-label label-${index + 1}`} key={label.id}>{label.title}</span>
                                                ))}
                                            </span>
                                            <strong>{previewTask.title}</strong>
                                            <span className="home-task-card-footer">☑ 2/3 <span>{previewTask.dueDate}</span></span>
                                        </article>
                                        <article className="home-rearrange-task muted">
                                            {sourceGroup.tasks[1]?.title}
                                        </article>
                                    </div>
                                    <div className="home-rearrange-column" dir="auto">
                                        <h4>{destinationGroup.title}</h4>
                                        <div className="home-task-drop-target">Drop task here</div>
                                        <div className="home-task-drop-placeholder" aria-hidden="true" />
                                        <article className="home-rearrange-task muted">
                                            {destinationGroup.tasks[0].title}
                                        </article>
                                    </div>
                                    <div className="home-dragged-task" dir="auto" aria-hidden="true">
                                        <span className="home-task-labels">
                                            {previewTaskLabels.map((label, index) => (
                                                <span className={`home-task-label label-${index + 1}`} key={label.id}>{label.title}</span>
                                            ))}
                                        </span>
                                        <strong>{previewTask.title}</strong>
                                        <span className="home-task-card-footer">☑ 2/3 <span>{previewTask.dueDate}</span></span>
                                        <svg viewBox="0 0 24 24" focusable="false">
                                            <path d="M4 2v18l5-5 3 7 3-1-3-7h7L4 2z" />
                                        </svg>
                                    </div>
                                </div>
                            </article>

                            <article className="home-guide-step home-task-details-step">
                                <div className="home-guide-copy">
                                    <span className="home-guide-step-label">05 / TASK DETAILS</span>
                                    <h3>Keep all the task context together</h3>
                                    <p>Expand the description, assign members, set labels and due dates, add checklists, and keep the conversation in comments and activity. Use the numbered guide below to find each option.</p>
                                </div>
                                <div className="home-guide-visual home-task-details-visual home-task-details-annotated" aria-label="Full task details window with description and task options highlighted">
                                    <HomeBoardToolbar />
                                    <div className="home-task-window-panel">
                                        <div className="home-task-window-header">
                                            <span>Task details</span>
                                            <span aria-hidden="true">×</span>
                                        </div>
                                        <div className="home-task-window-body">
                                            <main className="home-task-window-main">
                                                <div className="home-task-window-title" dir="auto">
                                                    <span className="home-task-check" aria-hidden="true">✓</span>
                                                    <h4>{previewTask.title}</h4>
                                                </div>
                                                <div className="home-task-option-row">
                                                    <span className="home-task-option home-task-option-add">
                                                        <span className="home-task-marker home-task-marker-1" aria-hidden="true">1</span>
                                                        + Add
                                                    </span>
                                                    <span className="home-task-option home-task-option-dates">
                                                        <span className="home-task-marker home-task-marker-2" aria-hidden="true">2</span>
                                                        ◷ Dates
                                                    </span>
                                                    <span className="home-task-option">Checklist</span>
                                                </div>
                                                <div className="home-task-meta-row">
                                                    <div className="home-task-members-section">
                                                        <span className="home-task-marker home-task-marker-3" aria-hidden="true">3</span>
                                                        <span className="home-task-details-label">MEMBERS</span>
                                                        <span className="home-task-member">N</span>
                                                        <span className="home-task-member">D</span>
                                                    </div>
                                                    <div>
                                                        <span className="home-task-details-label">LABELS</span>
                                                        <div className="home-task-labels">
                                                            {previewTaskLabels.map((label, index) => (
                                                                <span className={`home-task-label label-${index + 1}`} key={label.id}>{label.title}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <span className="home-task-details-label">DUE DATE</span>
                                                        <strong>{previewTask.dueDate}</strong>
                                                    </div>
                                                </div>
                                                <section className="home-task-description-open">
                                                    <span className="home-task-marker home-task-marker-4" aria-hidden="true">4</span>
                                                    <h5>Description</h5>
                                                    <p dir="auto">{previewTask.description}</p>
                                                </section>
                                                <section className="home-task-checklist">
                                                    <h5>Checklist</h5>
                                                    {previewChecklist.todos.map((todo) => (
                                                        <p key={todo.id}>
                                                            <span className={todo.isDone ? 'checked' : ''} aria-hidden="true">{todo.isDone ? '✓' : ''}</span>
                                                            {todo.title}
                                                        </p>
                                                    ))}
                                                </section>
                                            </main>
                                            <aside className="home-task-window-activity">
                                                <span className="home-task-marker home-task-marker-5" aria-hidden="true">5</span>
                                                <h4>Comments and activity</h4>
                                                <div className="home-task-comment-input">Write a comment...</div>
                                                <p dir="auto">{previewTaskComment.title}</p>
                                                <small>Comments and updates stay with the task.</small>
                                            </aside>
                                        </div>
                                    </div>
                                </div>
                                <div className="home-task-option-legend">
                                    <span><b>1</b> Add labels, dates, checklists, or members</span>
                                    <span><b>2</b> Set dates and reminders</span>
                                    <span><b>3</b> Assign people and labels</span>
                                    <span><b>4</b> Keep the description expanded</span>
                                    <span><b>5</b> Follow comments and activity</span>
                                </div>
                            </article>
                        </div>
                    </section>

                    <section className="home-action-section" aria-label="Explore the workspace">
                        <Link className="home-boards-link" to="/boards">
                            See it in action
                        </Link>
                    </section>

                    <section className="home-about-section">
                        <div>
                            <p className="home-about-eyebrow">Meet the team</p>
                            <h2>About Us</h2>
                            <p>
                                Learn more about the team, our vision, and the ideas
                                behind this Trello-inspired workspace.
                            </p>
                        </div>
                        <Link className="home-about-link" to="/about">
                            Read about us
                        </Link>
                    </section>
                </div>
            </main>
        </section>
    )
}
