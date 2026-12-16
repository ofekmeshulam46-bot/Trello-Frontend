import { useRef, useState, useEffect } from "react"
import DatePicker from "react-datepicker"
import { ChevronDownIcon, ClockIcon, CloseIcon } from "../../assets/icons/task-icons.jsx"
import { usePopoverPosition } from '../../customHooks/usePopoverPosition'
import { usePopoverDismiss } from '../../customHooks/usePopoverDismiss'
import {
    parseDate,
    toDateValue,
    toTimeValue,
    formatInputDate,
    formatButtonDate,
    getDateStatus
} from '../../services/board/board.dates.js'


export function TaskDates({
    dueDate = '',
    startDate = '',
    dueTime = '',
    onChange,
    compact = false,
    isOpen,
    setIsOpen,
    triggerRef,
    pickerOnly = false,
    isDone = false,
}) {

    const [activeDateType, setActiveDateType] = useState('due')
    const [draftStartDate, setDraftStartDate] = useState(startDate)
    const [draftDueDate, setDraftDueDate] = useState(dueDate)
    const [draftDueTime, setDraftDueTime] = useState(dueTime)


    const pickerRef = usePopoverDismiss(isOpen, () => setIsOpen(false), triggerRef)


    const popupRef = useRef(null)
    const popupPosition = usePopoverPosition(isOpen, triggerRef, popupRef)

    const formattedDate = formatButtonDate(dueDate || startDate, dueDate ? dueTime : '', compact)
    const selectedDate = parseDate(activeDateType === 'start' ? draftStartDate : draftDueDate)

    const dateStatus = getDateStatus(dueDate, dueTime, isDone)


    useEffect(() => {
        if (!isOpen) return

        setDraftStartDate(startDate)
        setDraftDueDate(dueDate)
        setDraftDueTime(dueTime || toTimeValue())


        setActiveDateType('due')
    }, [isOpen, startDate, dueDate, dueTime])


    function onTogglePicker(ev) {
        triggerRef.current = ev.currentTarget
        setIsOpen(!isOpen)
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
        })
        if (wasSaved !== false) setIsOpen(false)
    }

    async function onRemoveDates() {
        const wasSaved = await onChange({
            dueDate: '',
            startDate: '',
            dueTime: '',
        })
        if (wasSaved !== false) setIsOpen(false)
    }

    return <div
        className={`task-detail-field task-attribute-picker task-dates-field${compact ? ' task-dates-field-compact' : ''}`}
        ref={pickerRef}
    >
        {!pickerOnly && <>
            {!compact && <span className="task-detail-label">{dueDate ? 'Due date' : 'Start date'}</span>}
            <button
                className="task-due-date-button"
                type="button"
                aria-label={compact ? 'Open dates' : `Edit ${dueDate ? 'due date' : 'start date'}`}
                title={compact ? 'Open dates' : undefined}
                aria-expanded={isOpen}

                onClick={onTogglePicker}
            >
                {compact && <span className="task-due-date-icon" aria-hidden="true">{ClockIcon}</span>}
                <span>{compact ? (formattedDate || 'Dates') : (formattedDate || 'Set due date')}</span>

                {dateStatus && dateStatus !== 'upcoming' && (
                    <span className={`task-date-status ${dateStatus}`}>
                        {{
                            overdue: 'Overdue',
                            'overdue-long': 'Overdue',
                            'due-soon': 'Due soon',
                            complete: 'Complete'
                        }[dateStatus]}
                    </span>
                )}
                {!compact && <span className="task-due-date-chevron" aria-hidden="true">{ChevronDownIcon}</span>}
            </button>
        </>}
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
                    calendarClassName="task-boardly-calendar"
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


