import { useEffect, useRef } from 'react'

export function usePopoverDismiss(isOpen, onClose) {
    const menuRef = useRef(null)

    useEffect(() => {
        if (!isOpen) return

        function onPointerDown(ev) {
            if (!menuRef.current?.contains(ev.target)) {
                onClose()
            }
        }

        function onKeyDown(ev) {
            if (ev.key === 'Escape') {
                ev.stopPropagation()
                onClose()
            }
        }

        document.addEventListener('pointerdown', onPointerDown)
        document.addEventListener('keydown', onKeyDown, true)

        return () => {
            document.removeEventListener('pointerdown', onPointerDown)
            document.removeEventListener('keydown', onKeyDown, true)
        }
    }, [isOpen, onClose])

    return menuRef
}