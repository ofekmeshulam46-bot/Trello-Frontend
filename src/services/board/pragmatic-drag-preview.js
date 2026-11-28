import { setCustomNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/element/set-custom-native-drag-preview'

// A light, slightly-rotated native drag preview, similar to the lifted cards
// in Trello. This is a DOM snapshot, not a duplicate React component.
export function showTrelloDragPreview({ location, source, nativeSetDragImage }, rotation = 4) {
    const element = source.element
    const rect = element.getBoundingClientRect()

    setCustomNativeDragPreview({
        nativeSetDragImage,
        getOffset: () => ({
            x: location.current.input.clientX - rect.left,
            y: location.current.input.clientY - rect.top,
        }),
        render: ({ container }) => {
            const preview = element.cloneNode(true)
            preview.removeAttribute('id')
            preview.style.width = `${rect.width}px`
            preview.style.height = `${rect.height}px`
            preview.style.boxSizing = 'border-box'
            preview.style.transform = `rotate(${rotation}deg)`
            preview.style.opacity = '1'
            preview.style.filter = 'drop-shadow(0 9px 16px rgba(9, 30, 66, 0.3))'
            preview.style.pointerEvents = 'none'
            container.appendChild(preview)
            return () => preview.remove()
        },
    })
}
