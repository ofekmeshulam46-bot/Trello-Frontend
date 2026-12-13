import { useRef, useState } from "react"
import { CloseIcon, LabelsIcon, PlusIcon } from "../../assets/icons/task-icons.jsx"

import { usePopoverPosition } from '../../customHooks/usePopoverPosition.js'
import { usePopoverDismiss } from '../../customHooks/usePopoverDismiss.js'

const LABEL_COLORS = [
    '#baf3db', '#f8e6a0', '#ffe2bd', '#ffd5d2', '#dfd2fd',
    '#4bce97', '#e2b203', '#fea362', '#f87168', '#9f8fef',
    '#1f845a', '#946f00', '#b65c02', '#c9372c', '#8f4fc2',
    '#cce0ff', '#c6edfb', '#d3f1a7', '#fdd0ec', '#dcdfe4',
    '#579dff', '#60c6d2', '#8bd63d', '#e774bb', '#8590a2',
    '#0c66e4', '#1f7a8c', '#5f7c00', '#ae4787', '#6c757d',
]

function getLabelTextColor(color) {
    const [red, green, blue] = color.match(/[0-9a-f]{2}/gi).map(channel => parseInt(channel, 16))
    const luminanceOf = value => {
        const normalized = value / 255
        return normalized <= 0.04045
            ? normalized / 12.92
            : ((normalized + 0.055) / 1.055) ** 2.4
    }
    const backgroundLuminance = (
        0.2126 * luminanceOf(red)
        + 0.7152 * luminanceOf(green)
        + 0.0722 * luminanceOf(blue)
    )
    const darkTextLuminance = (
        0.2126 * luminanceOf(23)
        + 0.7152 * luminanceOf(43)
        + 0.0722 * luminanceOf(77)
    )
    const whiteContrast = 1.05 / (backgroundLuminance + 0.05)
    const darkContrast = (backgroundLuminance + 0.05) / (darkTextLuminance + 0.05)
    return whiteContrast > darkContrast ? '#fff' : '#172b4d'
}

export function TaskLabels({ labels = [], labelIds = [], onChange, onCreateLabel }) {
    const [isOpen, setIsOpen] = useState(false)
    const [searchText, setSearchText] = useState('')
    const [isCreatingLabel, setIsCreatingLabel] = useState(false)
    const [newLabelTitle, setNewLabelTitle] = useState('')
    const [newLabelColor, setNewLabelColor] = useState('')
    const [createError, setCreateError] = useState('')


    const triggerRef = useRef(null)
    const popupRef = useRef(null)

    const pickerRef = usePopoverDismiss(isOpen, () => {
        setIsOpen(false)
        setIsCreatingLabel(false)
    })

    const position = usePopoverPosition(
        isOpen, triggerRef, popupRef
    )

    const selectedLabels = labels.filter(label => labelIds.includes(label.id))
    const searchTerm = searchText.trim().toLowerCase()
    const filteredLabels = labels.filter(label =>
        (label.title || '').toLowerCase().includes(searchTerm)
    )


    function onToggleLabel(labelId) {
        const nextLabelIds = labelIds.includes(labelId)
            ? labelIds.filter(id => id !== labelId)
            : [...labelIds, labelId]
        onChange(nextLabelIds)
    }

    async function onSubmitNewLabel(ev) {
        ev.preventDefault()
        const title = newLabelTitle.trim()
        if (!title) return
        if (labels.some(label => (label.title || '').trim().toLowerCase() === title.toLowerCase())) {
            setCreateError('A label with this title already exists.')
            return
        }

        setCreateError('')
        const wasCreated = await onCreateLabel({ title, color: newLabelColor || undefined })
        if (!wasCreated) {
            setCreateError('Unable to create label. Please try again.')
            return
        }
        setIsOpen(false)
        setIsCreatingLabel(false)
        setSearchText('')
        setNewLabelTitle('')
        setNewLabelColor('')
    }

    return <div className="task-detail-field task-attribute-picker task-labels-field" ref={pickerRef}>
        <span className="task-detail-label">Labels</span>
        <div className="task-detail-options task-label-options" ref={triggerRef}>
            {selectedLabels.map(label => (
                <button
                    className="task-label-chip"
                    key={label.id}
                    title={label.title}
                    type="button"
                    aria-label={`Open label options for ${label.title}`}
                    aria-haspopup="dialog"
                    aria-expanded={isOpen}
                    onClick={() => {
                        setIsOpen(true)
                        setIsCreatingLabel(false)
                    }}
                    style={label.color ? {
                        backgroundColor: label.color,
                        color: getLabelTextColor(label.color),
                    } : undefined}
                >

                    {label.title}
                </button>
            ))}
            <button
                className="task-add-option"
                type="button"
                aria-label={isOpen ? 'Close label picker' : 'Choose labels'}
                aria-expanded={isOpen}
                onClick={() => {
                    setIsOpen(open => !open)
                    setIsCreatingLabel(false)
                }}
            >{PlusIcon}</button>
        </div>
        {isOpen && (
            <section 
            className="task-toolbar-popover task-label-picker-panel"
            ref={popupRef}
            style={{ position: 'fixed', ...position }}
            role="dialog" 
            aria-label="Labels"
            >
                <header className="task-picker-header">
                    {isCreatingLabel && (
                        <button
                            className="task-picker-back"
                            type="button"
                            aria-label="Back to labels"
                            onClick={() => {
                                setIsCreatingLabel(false)
                                setCreateError('')
                            }}
                        >‹</button>
                    )}
                    <h3>{isCreatingLabel ? 'Create label' : 'Labels'}</h3>
                    <button
                        type="button"
                        aria-label="Close label picker"
                        onClick={() => {
                            setIsOpen(false)
                            setIsCreatingLabel(false)
                        }}
                    >{CloseIcon}</button>
                </header>
                {isCreatingLabel ? (
                    <form className="task-label-create-form" onSubmit={onSubmitNewLabel}>
                        <span
                            className="task-label-create-preview"
                            style={{
                                backgroundColor: newLabelColor || '#dfe1e6',
                                color: getLabelTextColor(newLabelColor || '#dfe1e6'),
                            }}
                        >
                            {newLabelTitle.trim()}
                        </span>
                        <label htmlFor="task-new-label-title">Title</label>
                        <input
                            id="task-new-label-title"
                            className="task-picker-search"
                            type="text"
                            maxLength="40"
                            value={newLabelTitle}
                            onChange={ev => {
                                setNewLabelTitle(ev.target.value)
                                setCreateError('')
                            }}
                            autoFocus
                            required
                        />
                        <span className="task-label-create-color-title">Select a color</span>
                        <div className="task-label-create-colors" role="group" aria-label="Label color">
                            {LABEL_COLORS.map(color => (
                                <button
                                    className={newLabelColor === color ? 'selected' : ''}
                                    key={color}
                                    type="button"
                                    aria-label={`Select ${color} label color`}
                                    aria-pressed={newLabelColor === color}
                                    style={{ backgroundColor: color }}
                                    onClick={() => setNewLabelColor(color)}
                                />
                            ))}
                        </div>
                        <button
                            className="task-label-clear-color"
                            type="button"
                            disabled={!newLabelColor}
                            onClick={() => setNewLabelColor('')}
                        >
                            <span aria-hidden="true">{CloseIcon}</span>
                            Remove color
                        </button>
                        <div className="task-label-create-divider" aria-hidden="true" />
                        {createError && <p className="task-label-create-error" role="alert">{createError}</p>}
                        <button className="task-label-create-submit" type="submit" disabled={!newLabelTitle.trim()}>
                            Create
                        </button>
                    </form>
                ) : (
                    <>
                        <input
                            className="task-picker-search"
                            type="search"
                            placeholder="Search labels..."
                            aria-label="Search labels"
                            value={searchText}
                            onChange={ev => setSearchText(ev.target.value)}
                        />
                        <div className="task-picker-section">
                            <h4>Labels</h4>
                            {filteredLabels.map(label => (
                                <label className="task-label-picker-row" key={label.id}>
                                    <input
                                        type="checkbox"
                                        checked={labelIds.includes(label.id)}
                                        onChange={() => onToggleLabel(label.id)}
                                    />
                                    <span
                                        className="task-label-picker-swatch"
                                        style={{
                                            backgroundColor: label.color || '#dfe1e6',
                                            color: getLabelTextColor(label.color || '#dfe1e6'),
                                        }}
                                    >

                                        {label.title}
                                    </span>
                                </label>
                            ))}
                            {filteredLabels.length === 0 && (
                                <p className="task-picker-empty">No labels found.</p>
                            )}
                        </div>
                        <button
                            className="task-label-create-trigger"
                            type="button"
                            onClick={() => {
                                setIsCreatingLabel(true)
                                setCreateError('')
                            }}
                        >Create a new label</button>
                    </>
                )}
            </section>
        )}
    </div>
}
