const COVER_COLORS = [
    { name: 'Green', hex: '#22a06b' },
    { name: 'Yellow', hex: '#e2b203' },
    { name: 'Orange', hex: '#faa53d' },
    { name: 'Red', hex: '#f87168' },
    { name: 'Purple', hex: '#9f8fef' },
    { name: 'Blue', hex: '#579dff' },
    { name: 'Teal', hex: '#6cc3e0' },
    { name: 'Lime', hex: '#94c748' },
    { name: 'Magenta', hex: '#e774bb' },
    { name: 'Gray', hex: '#8590a2' },
]

export function TaskCover({ selectedColor, onSelectColor, onRemoveCover }) {
    return (
        <div className="task-cover-picker">
            <h4>Colors</h4>

            <div className="task-cover-color-grid">
                {COVER_COLORS.map(color => (
                    <button
                        key={color.hex}
                        type="button"
                        className={`task-cover-color${selectedColor === color.hex ? ' selected' : ''}`}
                        style={{ backgroundColor: color.hex }}
                        aria-label={color.name}
                        aria-pressed={selectedColor === color.hex}
                        title={color.name}
                        onClick={() => onSelectColor(color.hex)}
                    />
                ))}
            </div>

            <button type="button" onClick={onRemoveCover}>
                Remove cover
            </button>
        </div>
    )
}