import { useState } from "react"
import { PriorityIcon, ChevronDownIcon, ChevronRightIcon } from "../../assets/icons/task-icons.jsx"

export function TaskPriority({ priority = '', onChange }) {
    const [isExpanded, setIsExpanded] = useState(true)
    function onPriorityChange(ev) {
        onChange(ev.target.value)
    }

    return (
        <section className="modal-section custom-fields-section">
            <div className="section-header">
                <h2>
                    <button
                        className="task-description-toggle"
                        type="button"
                        aria-label={isExpanded ? 'Collapse priority' : 'Expand priority'}
                        aria-expanded={isExpanded}
                        onClick={() => setIsExpanded(expanded => !expanded)}
                    >
                        {isExpanded ? (
                            <>
                                <span className="task-description-toggle-default">{PriorityIcon}</span>
                                <span className="task-description-toggle-hover">{ChevronDownIcon}</span>
                            </>
                        ) : ChevronRightIcon}
                    </button>
                    Priority
                </h2>
            </div>

            {isExpanded && (
                <select
                    className={`modal-priority-select ${priority}`}
                    id="task-priority"
                    value={priority}
                    onChange={onPriorityChange}
                >
                    <option value="">Select...</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>

                </select>
                )}
        </section>
    )
}
