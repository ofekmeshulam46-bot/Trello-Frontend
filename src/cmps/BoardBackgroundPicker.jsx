import { useState } from "react"

export const BACKGROUND_PHOTOS = [
  {
    name: "Tropical Beach",
    thumb:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=85",
    full: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=90",
  },
  {
    name: "Alpine Peaks",
    thumb:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=85",
    full: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=90",
  },
  {
    name: "Starry Mountains",
    thumb:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=85",
    full: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=90",
  },
  {
    name: "Desert Highway",
    thumb:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=85",
    full: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1920&q=90",
  },
  {
    name: "Sunlit Forest",
    thumb:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=600&q=85",
    full: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1920&q=90",
  },
  {
    name: "Misty Hills",
    thumb:
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=85",
    full: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1920&q=90",
  },
  {
    name: "Ocean Waves",
    thumb:
      "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=600&q=85",
    full: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1920&q=90",
  },
  {
    name: "Red Canyon",
    thumb:
      "https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?auto=format&fit=crop&w=600&q=85",
    full: "https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?auto=format&fit=crop&w=1920&q=90",
  },
  {
    name: "Calm Lake",
    thumb:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=85",
    full: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=90",
  },
  {
    name: "Golden Dunes",
    thumb:
      "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=600&q=85",
    full: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1920&q=90",
  },
]

export const BACKGROUND_COLORS = [
  "linear-gradient(135deg, #0079bf, #5ba4cf)",
  "linear-gradient(135deg, #5b7cfa, #8c52ff)",
  "linear-gradient(135deg, #0b3c5d, #328cc1)",
  "linear-gradient(135deg, #e04f8d, #ff7a59)",
  "linear-gradient(135deg, #11998e, #38ef7d)",
  "linear-gradient(135deg, #232526, #414345)",
  "linear-gradient(135deg, #f7971e, #ffd200)",
  "linear-gradient(135deg, #6a11cb, #2575fc)",
  "#0079bf",
  "#d29034",
  "#519839",
  "#b04632",
  "#89609e",
  "#cd5a91",
  "#4bbf6b",
  "#00aecc",
]

export function BoardBackgroundPicker({
  subView,
  onSelectSubView,
  currentBackground,
  onSelectBackground,
}) {
  const [isSavingBg, setIsSavingBg] = useState(false)

  async function handlePick(value) {
    if (isSavingBg) return
    setIsSavingBg(true)
    try {
      await onSelectBackground(value)
    } finally {
      setIsSavingBg(false)
    }
  }

  if (subView === "photos") {
    return (
      <div
        className="board-bg-subgrid"
        role="list"
        aria-label="Background photos"
      >
        {BACKGROUND_PHOTOS.map((photo) => {
          const isSelected = currentBackground === photo.full
          return (
            <button
              key={photo.full}
              type="button"
              className={`board-bg-tile${isSelected ? " selected" : ""}`}
              title={photo.name}
              aria-label={photo.name}
              aria-pressed={isSelected}
              disabled={isSavingBg}
              style={{ backgroundImage: `url("${photo.thumb}")` }}
              onClick={() => handlePick(photo.full)}
            />
          )
        })}
      </div>
    )
  }

  if (subView === "colors") {
    return (
      <div
        className="board-bg-subgrid"
        role="list"
        aria-label="Background colors"
      >
        {BACKGROUND_COLORS.map((bg) => {
          const isSelected = currentBackground === bg
          return (
            <button
              key={bg}
              type="button"
              className={`board-bg-tile${isSelected ? " selected" : ""}`}
              title={bg}
              aria-label={`Select background ${bg}`}
              aria-pressed={isSelected}
              disabled={isSavingBg}
              style={{ background: bg }}
              onClick={() => handlePick(bg)}
            />
          )
        })}
      </div>
    )
  }

  return (
    <div className="board-bg-main-grid">
      <button
        type="button"
        className="board-bg-category-card"
        onClick={() => onSelectSubView("photos")}
      >
        <span
          className="board-bg-thumb board-bg-photos-collage"
          aria-hidden="true"
        >
          {BACKGROUND_PHOTOS.slice(0, 6).map((photo) => (
            <img key={photo.name} src={photo.thumb} alt="" />
          ))}
        </span>
        <span className="board-bg-category-label">Photos</span>
      </button>

      <button
        type="button"
        className="board-bg-category-card"
        onClick={() => onSelectSubView("colors")}
      >
        <span
          className="board-bg-thumb board-bg-colors-preview"
          aria-hidden="true"
        >
          <span className="board-bg-color-bar top" />
          <span className="board-bg-color-bar bottom" />
        </span>
        <span className="board-bg-category-label">Colors</span>
      </button>
    </div>
  )
}
