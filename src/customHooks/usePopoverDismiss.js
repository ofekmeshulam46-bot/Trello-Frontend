import { useEffect, useRef } from 'react'

export function usePopoverDismiss(isOpen, onClose, triggerRef) {
    const menuRef = useRef(null)

    useEffect(() => {
        if (!isOpen) return

        function onPointerDown(ev) {
            if (triggerRef?.current?.contains(ev.target)) return

            if (!menuRef.current?.contains(ev.target)) {
                if (ev.target.classList?.contains('task-details-modal')) {
                    ev.preventDefault()
                }

                onClose()
            }
        }

        function onKeyDown(ev) {
            if (ev.key === 'Escape') {
                ev.stopPropagation()
                onClose()
            }
        }

        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('keydown', onKeyDown, true)

        return () => {
            document.removeEventListener('pointerdown', onPointerDown, true)
            document.removeEventListener('keydown', onKeyDown, true)
        }
    }, [isOpen, onClose])

    return menuRef
}