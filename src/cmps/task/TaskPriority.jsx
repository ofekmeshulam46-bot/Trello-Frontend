import {
    CustomFieldsIcon,
    PriorityIcon,
} from "../../assets/icons/task-icons.jsx"

export function TaskPriority({ priority = '', onChange }) {
    function onPriorityChange(ev) {
        onChange(ev.target.value)
    }

    return (
        <section className="modal-section custom-fields-section">
            <div className="section-header">
                <h2><span aria-hidden="true">{CustomFieldsIcon}</span>Custom Fields</h2>
            </div>
            <label className="modal-priority-label" htmlFor="task-priority">
                <span aria-hidden="true">{PriorityIcon}</span>
                Priority
            </label>
            <select
                className="modal-priority-select"
                id="task-priority"
                value={priority}
                onChange={onPriorityChange}
            >
                <option value="">Select...</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
            </select>
        </section>
    )
}
