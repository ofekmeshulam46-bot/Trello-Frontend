import {
    CloseIcon,
    CoverIcon,
    MoreIcon,
} from "../../assets/icons/task-icons.jsx"
import { useState, useRef } from 'react'
import { TaskCover } from './TaskCover.jsx'
import { usePopoverPosition } from '../../customHooks/usePopoverPosition.js'
import { usePopoverDismiss } from '../../customHooks/usePopoverDismiss.js'


export function TaskHeader({
    task,
    group,
    onClose,
    onRemoveCover,
    onSelectCoverColor }) {
    const [isCoverOpen, setIsCoverOpen] = useState(false)
    const triggerRef = useRef(null)

    const popupRef = usePopoverDismiss(
        isCoverOpen,
        () => setIsCoverOpen(false),
        triggerRef
    )

    const position = usePopoverPosition(
        isCoverOpen, triggerRef, popupRef
    )

    const { backgroundImage, backgroundColor } = task.style || {}

    return <header
        className={`task-header${backgroundImage ? ' has-image' : backgroundColor ? ' has-color' : ''}`}
        style={{
            backgroundColor,
            backgroundImage: backgroundImage
                ? `url("${backgroundImage}")`
                : undefined,
        }}
    >
        <span className="status">{group?.title}</span>
        <div className="actions">

            <button className="task-icon-btn" type="button" aria-label="Cover" title="Cover" ref={triggerRef} onClick={() => setIsCoverOpen(prev => !prev)}>
                {CoverIcon}
            </button>
            <button className="task-icon-btn" type="button" aria-label="More" title="More">
                {MoreIcon}
            </button>
            <button className="task-icon-btn" type="button" aria-label="Close task details" onClick={onClose}>
                {CloseIcon}
            </button>
        </div>
        {(backgroundImage || backgroundColor) && (
            <button
                className="task-remove-cover-btn"
                type="button"
                onClick={onRemoveCover}
            >
                Remove cover
            </button>
        )}
        {isCoverOpen && (
            <div
                ref={popupRef}
                className="task-popover task-cover-popover"
                style={{ position: 'fixed', ...position }}
            >
                <TaskCover
                    selectedColor={backgroundColor}
                    onSelectColor={onSelectCoverColor}
                    onRemoveCover={onRemoveCover}
                />
            </div>
        )}
    </header>
}