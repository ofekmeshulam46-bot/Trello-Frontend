import { BoardSidebar } from '../cmps/BoardSidebar.jsx'

export function HomePage() {
    return (
        <section className="home">
            <BoardSidebar />
            <main className="home-main">
                <h1>Home</h1>
            </main>
        </section>
    )
}
