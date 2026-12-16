import '../assets/styles/cmps/Loader.css'

export function Loader({ label = 'Boardly', ariaLabel = 'Loading board' }) {
  return (
    <div className="loader" role="status" aria-live="polite" aria-label={ariaLabel}>
      <div className="loader__brand">
        <span className="loader__badge" aria-hidden="true">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="30 16 180 180"
            width="44"
            height="44"
            fill="none"
          >
            <defs>
              <linearGradient
                id="boardlyLogoGrad"
                x1="30"
                y1="20"
                x2="210"
                y2="200"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#1E88E5" />
                <stop offset="100%" stopColor="#0554C7" />
              </linearGradient>
              <filter
                id="logoCardShadow"
                x="-15%"
                y="-15%"
                width="135%"
                height="135%"
              >
                <feDropShadow
                  dx="0"
                  dy="4"
                  stdDeviation="3.5"
                  floodColor="#022C7A"
                  floodOpacity="0.28"
                />
              </filter>
            </defs>

            {/* Rounded Square Icon */}
            <rect
              className="logo-box"
              x="35"
              y="20"
              width="170"
              height="170"
              rx="42"
              fill="url(#boardlyLogoGrad)"
            />

            {/* Column 1 */}
            <rect
              className="logo-col logo-col--1"
              x="64"
              y="52"
              width="32"
              height="106"
              rx="7.5"
              fill="#FFFFFF"
            />
            <line
              className="logo-stroke logo-stroke--1"
              pathLength="1"
              x1="64"
              y1="67"
              x2="96"
              y2="67"
              stroke="#0D6EFD"
              strokeWidth="3.6"
            />

            {/* Column 2 */}
            <rect
              className="logo-col logo-col--2"
              x="104"
              y="52"
              width="32"
              height="106"
              rx="7.5"
              fill="#FFFFFF"
            />
            <line
              className="logo-stroke logo-stroke--2"
              pathLength="1"
              x1="104"
              y1="67"
              x2="136"
              y2="67"
              stroke="#0D6EFD"
              strokeWidth="3.6"
            />

            {/* Column 3 Placeholder */}
            <rect
              className="logo-col logo-col--3"
              x="144"
              y="52"
              width="32"
              height="106"
              rx="7.5"
              fill="#FFFFFF"
              fillOpacity="0.2"
            />

            {/* Floating Card */}
            <g className="logo-floating-card" filter="url(#logoCardShadow)">
              <rect
                x="147"
                y="58"
                width="32"
                height="94"
                rx="7.5"
                fill="#FFFFFF"
              />
              <line
                x1="147"
                y1="73"
                x2="179"
                y2="73"
                stroke="#0D6EFD"
                strokeWidth="3.6"
              />
              <line
                className="logo-stroke logo-stroke--3"
                pathLength="1"
                x1="154"
                y1="82"
                x2="172"
                y2="82"
                stroke="#B3D4FC"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <line
                className="logo-stroke logo-stroke--4"
                pathLength="1"
                x1="154"
                y1="90"
                x2="166"
                y2="90"
                stroke="#B3D4FC"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </span>

        {label && (
          <span className="loader__wordmark-mask">
            <span className="loader__wordmark">{label}</span>
          </span>
        )}
      </div>

      <div className="loader__track" aria-hidden="true">
        <div className="loader__fill" />
      </div>
    </div>
  )
}