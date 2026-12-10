import { useLayoutEffect, useState } from 'react'

export function usePopoverPosition(isOpen, triggerRef, popupRef) {
    const [position, setPosition] = useState(null)

    useLayoutEffect(() => {
        if (!isOpen) return

        function updatePosition() {
            const trigger = triggerRef.current
            const popup = popupRef.current

            if (!trigger || !popup) return

            const rect = trigger.getBoundingClientRect()
            const zoom = popup.currentCSSZoom || 1
            const margin = 12

            const width = popup.offsetWidth * zoom
            const height = (
                popup.scrollHeight +
                popup.offsetHeight -
                popup.clientHeight
            ) * zoom

            const maxHeight = (window.innerHeight - margin * 2) / zoom

            const top = Math.max(
                margin,
                Math.min(rect.bottom + 6, window.innerHeight - height - margin)
            ) / zoom

            const left = Math.max(
                margin,
                Math.min(rect.left, window.innerWidth - width - margin)
            ) / zoom

            setPosition({ top, left, maxHeight })
        }

        updatePosition()

        const observer = new ResizeObserver(updatePosition)
        if (popupRef.current) observer.observe(popupRef.current)

        window.addEventListener('resize', updatePosition)
        window.addEventListener('scroll', updatePosition, true)

        return () => {
            observer.disconnect()
            window.removeEventListener('resize', updatePosition)
            window.removeEventListener('scroll', updatePosition, true)
        }
    }, [isOpen, triggerRef, popupRef])

    return position
}