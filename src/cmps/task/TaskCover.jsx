import { BOARD_COLORS } from '../../services/board/board.colors.js'
const COVER_COLORS = BOARD_COLORS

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
                    >
                        {selectedColor === color.hex && (
                            <span aria-hidden="true">✓</span>
                        )}
                    </button>
                ))}
            </div>

            <button type="button" onClick={onRemoveCover}>
                Remove cover
            </button>
        </div>
    )
}