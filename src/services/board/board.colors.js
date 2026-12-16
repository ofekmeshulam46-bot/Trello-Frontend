export const BOARD_COLORS = [
    { name: 'Green', hex: '#82c5a5' },
    { name: 'Yellow', hex: '#e9cf79' },
    { name: 'Orange', hex: '#f4b486' },
    { name: 'Red', hex: '#ec9292' },
    { name: 'Purple', hex: '#b5a4de' },
    { name: 'Blue', hex: '#91b9e8' },
    { name: 'Teal', hex: '#91ced8' },
    { name: 'Lime', hex: '#b6cf87' },
    { name: 'Magenta', hex: '#dea2c5' },
    { name: 'Gray', hex: '#a6adb9' },
]

export function getLabelTextColor(color) {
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