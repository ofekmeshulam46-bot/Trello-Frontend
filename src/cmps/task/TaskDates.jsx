import { useEffect, useRef, useState } from "react"
import DatePicker from "react-datepicker"
import { ChevronDownIcon, ClockIcon, CloseIcon } from "../../assets/icons/task-icons.jsx"
import { usePopoverPosition } from '../../customHooks/usePopoverPosition'

function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null
    const [year, month, day] = value.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
        ? date
        : null
}

function toDateValue(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function toTimeValue(date = new Date()) {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function formatInputDate(value) {
    const date = parseDate(value)
    return date ? `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}` : ''
}

function formatButtonDate(value, time, includeYear = false) {
    const date = parseDate(value)
    if (!date) return ''

    const dateOptions = { month: 'short', day: 'numeric' }
    if (includeYear) dateOptions.year = 'numeric'
    const dateLabel = date.toLocaleDateString([], dateOptions)
    if (!time) return dateLabel

    const [hours, minutes] = time.split(':').map(Number)
    if (!Number.isInteger(hours) || !Number.isInteger(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        return dateLabel
    }

    date.setHours(hours, minutes)
    const timeLabel = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    return `${dateLabel}, ${timeLabel}`
}

export function TaskDates({
    dueDate = '',
    startDate = '',
    dueTime = '',
    recurring = 'never',
    reminder = '1d',
    onChange,
    compact = false,
}) {
    const [isOpen, setIsOpen] = useState(false)
    const [activeDateType, setActiveDateType] = useState('due')
    const [draftStartDate, setDraftStartDate] = useState(startDate)
    const [draftDueDate, setDraftDueDate] = useState(dueDate)
    const [draftDueTime, setDraftDueTime] = useState(dueTime)
    const [draftRecurring, setDraftRecurring] = useState(recurring)
    const [draftReminder, setDraftReminder] = useState(reminder)
    const pickerRef = useRef(null)
    const triggerRef = useRef(null)

    const popupRef = useRef(null)
    const popupPosition = usePopoverPosition(isOpen, triggerRef, popupRef)

    useEffect(() => {
        if (!isOpen) return
        
        function onPointerDown(ev) {
            if (
                !popupRef.current?.contains(ev.target) &&
                !triggerRef.current?.contains(ev.target)
            ) {
                setIsOpen(false)
            }
        }
        document.addEventListener('pointerdown', onPointerDown, true)
        return () => {
            document.removeEventListener('pointerdown', onPointerDown, true)
        }

        // function updatePopupPosition() {
        //     const rect = triggerRef.current?.getBoundingClientRect()
        //     if (!rect) return

        //     const width = Math.min(286, window.innerWidth - 24)
        //     const top = rect.bottom + 6
        //     const maxHeight = Math.max(0, window.innerHeight - top - 12)
        //     const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12))

        //     setPopupPosition(position => (
        //         position?.top === top && position?.left === left && position?.maxHeight === maxHeight
        //             ? position
        //             : { top, left, maxHeight }
        //     ))
        // }

        // function onPointerDown(ev) {
        //     if (!pickerRef.current?.contains(ev.target)) setIsOpen(false)
        // }

        // updatePopupPosition()
        // document.addEventListener('pointerdown', onPointerDown)
        // window.addEventListener('resize', updatePopupPosition)
        // window.addEventListener('scroll', updatePopupPosition, true)
        // return () => {
        //     document.removeEventListener('pointerdown', onPointerDown)
        //     window.removeEventListener('resize', updatePopupPosition)
        //     window.removeEventListener('scroll', updatePopupPosition, true)
        // }
    }, [isOpen])

    const formattedDate = formatButtonDate(dueDate || startDate, dueDate ? dueTime : '', compact)
    const selectedDate = parseDate(activeDateType === 'start' ? draftStartDate : draftDueDate)
    const due = parseDate(dueDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const isOverdue = Boolean(due && due < today)

    function onTogglePicker() {
        if (isOpen) {
            setIsOpen(false)
            return
        }

        setDraftStartDate(startDate)
        setDraftDueDate(dueDate)
        setDraftDueTime(dueTime || toTimeValue())
        setDraftRecurring(recurring || 'never')
        setDraftReminder(reminder || '1d')
        setActiveDateType('due')

        setIsOpen(true)
    }

    function onSelectDate(date) {
        if (!date) return
        const value = toDateValue(date)
        if (activeDateType === 'start') {
            setDraftStartDate(value)
            return
        }
        setDraftDueDate(value)
        if (!draftDueTime) setDraftDueTime(toTimeValue())
    }

    async function onSaveDates() {
        const wasSaved = await onChange({
            dueDate: draftDueDate,
            startDate: draftStartDate,
            dueTime: draftDueDate ? draftDueTime : '',
            recurring: draftRecurring,
            reminder: draftDueDate ? draftReminder : '',
        })
        if (wasSaved !== false) setIsOpen(false)
    }

    async function onRemoveDates() {
        const wasSaved = await onChange({
            dueDate: '',
            startDate: '',
            dueTime: '',
            recurring: 'never',
            reminder: '',
        })
        if (wasSaved !== false) setIsOpen(false)
    }

    return <div
        className={`task-detail-field task-attribute-picker task-dates-field${compact ? ' task-dates-field-compact' : ''}`}
        ref={pickerRef}
    >
        {!compact && <span className="task-detail-label">{dueDate ? 'Due date' : 'Start date'}</span>}
        <button
            className="task-due-date-button"
            type="button"
            aria-label={compact ? 'Open dates' : `Edit ${dueDate ? 'due date' : 'start date'}`}
            title={compact ? 'Open dates' : undefined}
            aria-expanded={isOpen}
            ref={triggerRef}
            onClick={onTogglePicker}
        >
            {compact && <span className="task-due-date-icon" aria-hidden="true">{ClockIcon}</span>}
            <span>{compact ? (formattedDate || 'Dates') : (formattedDate || 'Set due date')}</span>
            {isOverdue && <span className="task-due-date-overdue">Overdue</span>}
            {!compact && <span className="task-due-date-chevron" aria-hidden="true">{ChevronDownIcon}</span>}
        </button>
        {isOpen && (
            <div
                className="task-toolbar-popover task-date-picker"
                ref={popupRef}
                role="dialog"
                aria-label="Dates"
                style={popupPosition ? {
                    position: 'fixed',
                    top: popupPosition.top,
                    left: popupPosition.left,
                    maxHeight: popupPosition.maxHeight,
                } : undefined}
            >
                <header className="task-date-picker-header">
                    <h2>Dates</h2>
                    <button
                        type="button"
                        aria-label="Close date picker"
                        onClick={() => setIsOpen(false)}
                    >
                        {CloseIcon}
                    </button>
                </header>
                <DatePicker
                    calendarClassName="task-trello-calendar"
                    selected={selectedDate}
                    inline
                    fixedHeight
                    onChange={onSelectDate}
                    renderCustomHeader={({ date, decreaseMonth, increaseMonth, decreaseYear, increaseYear }) => (
                        <div className="task-date-calendar-header">
                            <button type="button" aria-label="Previous year" onClick={decreaseYear}>«</button>
                            <button type="button" aria-label="Previous month" onClick={decreaseMonth}>‹</button>
                            <strong>{date.toLocaleDateString([], { month: 'long', year: 'numeric' })}</strong>
                            <button type="button" aria-label="Next month" onClick={increaseMonth}>›</button>
                            <button type="button" aria-label="Next year" onClick={increaseYear}>»</button>
                        </div>
                    )}
                />
                <div className="task-date-settings">
                    <div className="task-date-setting">
                        <label className="task-date-setting-title" htmlFor="task-start-date">Start date</label>
                        <div className="task-date-setting-row">
                            <input
                                type="checkbox"
                                aria-label="Enable start date"
                                checked={Boolean(draftStartDate)}
                                onChange={ev => {
                                    setActiveDateType('start')
                                    setDraftStartDate(ev.target.checked ? draftStartDate || toDateValue(new Date()) : '')
                                }}
                            />
                            <button
                                className="task-date-value"
                                id="task-start-date"
                                type="button"
                                disabled={!draftStartDate}
                                onClick={() => setActiveDateType('start')}
                            >
                                {formatInputDate(draftStartDate) || 'M/D/YYYY'}
                            </button>
                        </div>
                    </div>

                    <div className="task-date-setting">
                        <label className="task-date-setting-title" htmlFor="task-due-date">Due date</label>
                        <div className="task-date-setting-row task-date-due-row">
                            <input
                                type="checkbox"
                                aria-label="Enable due date"
                                checked={Boolean(draftDueDate)}
                                onChange={ev => {
                                    setActiveDateType('due')
                                    setDraftDueDate(ev.target.checked ? draftDueDate || toDateValue(new Date()) : '')
                                    if (ev.target.checked && !draftDueTime) setDraftDueTime(toTimeValue())
                                }}
                            />
                            <button
                                className="task-date-value"
                                id="task-due-date"
                                type="button"
                                disabled={!draftDueDate}
                                onClick={() => setActiveDateType('due')}
                            >
                                {formatInputDate(draftDueDate) || 'M/D/YYYY'}
                            </button>
                            <input
                                className="task-date-time"
                                type="time"
                                aria-label="Due time"
                                value={draftDueTime}
                                disabled={!draftDueDate}
                                onChange={ev => setDraftDueTime(ev.target.value)}
                            />
                        </div>
                    </div>

                    <label className="task-date-setting">
                        <span className="task-date-setting-title">Recurring</span>
                        <select value={draftRecurring} onChange={ev => setDraftRecurring(ev.target.value)}>
                            <option value="never">Never</option>
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                            <option value="yearly">Yearly</option>
                        </select>
                    </label>

                    <label className="task-date-setting">
                        <span className="task-date-setting-title">Set due date reminder</span>
                        <select
                            value={draftReminder}
                            disabled={!draftDueDate}
                            onChange={ev => setDraftReminder(ev.target.value)}
                        >
                            <option value="">None</option>
                            <option value="at-due">At time of due date</option>
                            <option value="5m">5 minutes before</option>
                            <option value="10m">10 minutes before</option>
                            <option value="1h">1 hour before</option>
                            <option value="1d">1 Day before</option>
                            <option value="2d">2 Days before</option>
                            <option value="1w">1 Week before</option>
                        </select>
                        <span className="task-date-reminder-note">
                            Reminders will be sent to all members and watchers of this card.
                        </span>
                    </label>
                </div>
                <div className="task-date-actions">
                    <button className="task-date-save" type="button" onClick={onSaveDates}>Save</button>
                    <button
                        className="task-date-remove"
                        type="button"
                        disabled={!draftDueDate && !draftStartDate}
                        onClick={onRemoveDates}
                    >
                        Remove
                    </button>
                </div>
            </div>
        )}
    </div>
}
