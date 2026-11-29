import { BoardSidebar } from '../cmps/BoardSidebar.jsx'
import { Link } from 'react-router-dom'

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
                            <h2>Beautiful design</h2>
                            <p>A clean, thoughtful interface keeps your workspace inviting, easy to navigate, and focused on what matters.</p>
                        </article>
                    </div>

                    <Link className="home-boards-link" to="/boards">
                        Explore our boards
                    </Link>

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
