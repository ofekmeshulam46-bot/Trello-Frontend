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
                        We built this project as a Trello-inspired productivity app
                        where people can organize work,hobbies,and personal projects into boards, lists, and tasks.
                        It combines an intuitive workspace with React and Redux to create a fast,beautiful and efficient planning experience.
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
                            <h2>Build with React</h2>
                            <p>Explore reusable components, Redux state management, and responsive CSS.</p>
                        </article>
                    </div>

                    <Link className="home-boards-link" to="/boards">
                        Explore our boards
                    </Link>

                    <section className="home-about-section">
                        <div>
                            <p className="home-about-eyebrow">Meet the project</p>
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
