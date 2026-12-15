import { UserAvatar } from './UserAvatar.jsx'


export function BoardFilter({
    filters,
    onChange,
    onClose,
    members = [],
    labels = [],
    currentUserId
}) {

    function toggleFilter(field, value) {
        const selected = filters[field]

        onChange({
            ...filters,
            [field]: selected.includes(value)
                ? selected.filter(item => item !== value)
                : [...selected, value]
        })
    }

    function handleKeywordChange(ev) {
        onChange({
            ...filters,
            keyword: ev.target.value
        })
    }

    return (
        <div className="board-filter-popover">

            <div className="board-filter-header">
                <span>Filter</span>

                <button
                    type="button"
                    className="board-filter-clear"
                    onClick={() => onChange({
                        ...filters,
                        keyword: '',
                        members: [],
                        status: [],
                        dueDates: [],
                        labels: [],
                        activity: []
                    })}
                >
                    Clear
                </button>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close filter"
                >
                    ×
                </button>
            </div>

            <div className="board-filter-content">

                <section className="board-filter-section">
                    <h4>Keyword</h4>

                    <input
                        type="text"
                        placeholder="Enter a keyword..."
                        value={filters.keyword}
                        onChange={handleKeywordChange}
                    />

                    <p>Search cards, members, labels, and more.</p>
                </section>


                <section className="board-filter-section">
                    <h4>Members</h4>

                    <label className="board-filter-option">
                        <input
                            type="checkbox"
                            checked={filters.members.includes('none')}
                            onChange={() => toggleFilter('members', 'none')}
                        />
                        <span className="filter-date-icon">
                            <img
                                src="/img/no-member.svg"
                                alt=""
                            />
                        </span>

                        <span>No members</span>
                    </label>

                    <label className="board-filter-option">
                        <input
                            type="checkbox"
                            disabled={!currentUserId}
                            checked={filters.members.includes('me')}
                            onChange={() => toggleFilter('members', 'me')}
                        />
                        <UserAvatar
                            user={{ _id: currentUserId }}
                            size={24}
                        />

                        <span>Cards assigned to me</span>
                    </label>

                    <details className="board-filter-select">
                        <summary>
                            <span className="filter-select-members-text">
                                Select members

                                {filters.members.filter(
                                    id => id !== 'none' && id !== 'me'
                                ).length > 0 && (
                                        <span className="filter-selected-count">
                                            {filters.members.filter(
                                                id => id !== 'none' && id !== 'me'
                                            ).length}
                                        </span>
                                    )}
                            </span>

                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="m6 9 6 6 6-6" />
                            </svg>
                        </summary>

                        {members.map(member => (
                            <label
                                className="board-filter-option"
                                key={member._id}
                            >
                                <input
                                    type="checkbox"
                                    checked={filters.members.includes(member._id)}
                                    onChange={() =>
                                        toggleFilter('members', member._id)
                                    }
                                />

                                <UserAvatar user={member} size={24} />

                                <span>{member.fullname}</span>
                            </label>
                        ))}
                    </details>
                </section>



                <section className="board-filter-section">
                    <h4>Card status</h4>

                    {[
                        { value: 'complete', label: 'Marked as complete' },
                        { value: 'incomplete', label: 'Not marked as complete' }
                    ].map(option => (
                        <label
                            className="board-filter-option"
                            key={option.value}
                        >
                            <input
                                type="checkbox"
                                checked={filters.status.includes(option.value)}
                                onChange={ev => {
                                    const status = ev.target.checked
                                        ? [...filters.status, option.value]
                                        : filters.status.filter(
                                            value => value !== option.value
                                        )

                                    onChange({ ...filters, status })
                                }}
                            />

                            <span>{option.label}</span>
                        </label>
                    ))}
                </section>

                <section className="board-filter-section">
                    <h4>Due date</h4>

                    {[
                        { value: 'none', label: 'No dates' },
                        { value: 'overdue', label: 'Overdue' },
                        { value: 'day', label: 'Due in the next day' },
                        { value: 'week', label: 'Due in the next week' },
                        { value: 'month', label: 'Due in the next month' }
                    ].map(option => (
                        <label
                            className="board-filter-option"
                            key={option.value}
                        >
                            <input
                                type="checkbox"
                                checked={filters.dueDates.includes(option.value)}
                                onChange={() =>
                                    toggleFilter('dueDates', option.value)
                                }
                            />

                            <span className={`filter-date-icon ${option.value}`}>
                                {option.value === 'none' ? (
                                    <svg width="16" height="16" viewBox="0 0 24 24"
                                        fill="none" stroke="currentColor" strokeWidth="1.8">
                                        <rect x="3" y="5" width="18" height="16" rx="2" />
                                        <path d="M16 3v4M8 3v4M3 10h18" />
                                    </svg>
                                ) : (
                                    <svg width="16" height="16" viewBox="0 0 24 24"
                                        fill="none" stroke="currentColor" strokeWidth="1.8">
                                        <circle cx="12" cy="12" r="9" />
                                        <path d="M12 7v5l3 2" />
                                    </svg>
                                )}
                            </span>

                            <span>{option.label}</span>
                        </label>
                    ))}
                </section>

                <section className="board-filter-section">
                    <h4>Labels</h4>

                    <label className="board-filter-option">
                        <input
                            type="checkbox"
                            checked={filters.labels.includes('none')}
                            onChange={() => toggleFilter('labels', 'none')}
                        />
                        <span className="filter-date-icon">
                            <img
                                src="/img/label-empty.svg"
                                alt=""
                            />
                        </span>

                        <span>No labels</span>
                    </label>

                    {labels.map(label => (
                        <label
                            className="board-filter-option"
                            key={label.id}
                        >
                            <input
                                type="checkbox"
                                checked={filters.labels.includes(label.id)}
                                onChange={() =>
                                    toggleFilter('labels', label.id)
                                }
                            />

                            <span
                                className="filter-label-chip"
                                style={{
                                    backgroundColor: label.color || '#dfe1e6'
                                }}
                            >
                                {label.title}
                            </span>
                        </label>
                    ))}
                </section>

                <div className="board-filter-divider" />

                <label className="board-filter-collapse">
                    <span>Collapse lists with no matching cards</span>

                    <input
                        type="checkbox"
                        checked={filters.collapseEmpty}
                        onChange={ev => onChange({
                            ...filters,
                            collapseEmpty: ev.target.checked
                        })}
                    />
                </label>
                <section className="board-filter-match-mode">
                    <select
                        value={filters.matchMode}
                        onChange={ev => onChange({
                            ...filters,
                            matchMode: ev.target.value
                        })}
                    >
                        <option value="any">Any match</option>
                        <option value="all">All match</option>
                    </select>

                    <p>
                        {filters.matchMode === 'any'
                            ? 'Cards match any selected filter.'
                            : 'Cards match all selected filters.'}
                    </p>
                </section>


            </div>
        </div>
    )
}
