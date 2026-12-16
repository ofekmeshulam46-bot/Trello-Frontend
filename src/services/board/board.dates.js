


export function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null
    const [year, month, day] = value.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
        ? date
        : null
}

export function toDateValue(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function toTimeValue(date = new Date()) {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

export function formatInputDate(value) {
    const date = parseDate(value)
    return date ? `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}` : ''
}

export function formatButtonDate(value, time, includeYear = false) {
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


export function getDateStatus(dueDate, dueTime, isDone) {
    const timeLeft = getDueDateDifference(dueDate, dueTime)
    if (timeLeft === null) return null
    if (isDone) return 'complete'

    const DAY = 24 * 60 * 60 * 1000

    if (timeLeft <= -DAY) return 'overdue-long'
    if (timeLeft <= 0) return 'overdue'
    if (timeLeft <= DAY) return 'due-soon'

    return 'upcoming'
}


export function getDueDateDifference(dueDate, dueTime) {
    const due = parseDate(dueDate)
    if (!due) return null

    if (dueTime) {
        const [hours, minutes] = dueTime.split(':').map(Number)
        due.setHours(hours, minutes)
    } else {
        due.setHours(23, 59, 59, 999)
    }

    return due.getTime() - Date.now()
}