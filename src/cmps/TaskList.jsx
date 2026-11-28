import { useEffect, useRef } from 'react'
import { showTrelloDragPreview } from '../services/board/pragmatic-drag-preview.js'
import { TaskPreview } from './TaskPreview.jsx'
import { draggable, dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine'
import { autoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element'
import { attachClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge/attach-closest-edge'

// Each card registers with Pragmatic Drag and Drop; there are no native React
// drag handlers left on card elements.
function DraggableTask({ task, labels, boardId, groupId, indicator, isDragging }) {
    const elementRef = useRef(null)

    useEffect(() => {
        const element = elementRef.current
        if (!element) return

        return combine(
            draggable({
                element,
                getInitialData: () => ({ type: 'trello-card', taskId: task.id, sourceGroupId: groupId }),
                onGenerateDragPreview: args => showTrelloDragPreview(args, 4),
            }),
            dropTargetForElements({
                element,
                canDrop: ({ source }) => source.data.type === 'trello-card',
                getData: ({ input, element }) => attachClosestEdge(
                    { type: 'trello-card-target', taskId: task.id, groupId },
                    { input, element, allowedEdges: ['top', 'bottom'] }
                ),
            })
        )
    }, [task.id, groupId])

    return (
        <li
            ref={elementRef}
            className={[
                indicator?.taskId === task.id && indicator?.groupId === groupId
                    ? `drop-${indicator.edge === 'bottom' ? 'after' : 'before'}` : '',
                isDragging ? 'task-dragging' : '',
            ].filter(Boolean).join(' ')}
        >
            <TaskPreview task={task} labels={labels} boardId={boardId} groupId={groupId} />
        </li>
    )
}

export function TaskList({ tasks, labels = [], boardId, groupId, dragState = null, indicator = null }) {
    const containerRef = useRef(null)

    useEffect(() => {
        const element = containerRef.current
        if (!element) return
        return combine(
            autoScrollForElements({ element }),
            dropTargetForElements({
            element,
            canDrop: ({ source }) => source.data.type === 'trello-card',
            getData: () => ({ type: 'trello-card-container', groupId }),
        })
        )
    }, [groupId])

    const emptyHighlight = indicator?.type === 'trello-card-container' &&
        indicator?.groupId === groupId && tasks.length === 0

    return (
        <section ref={containerRef} className={`group-cards ${emptyHighlight ? 'drop-empty' : ''}`}>
            <ul className="task-list">
                {tasks.map(task => (
                    <DraggableTask
                        key={task.id}
                        task={task}
                        labels={labels}
                        boardId={boardId}
                        groupId={groupId}
                        indicator={indicator}
                        isDragging={dragState?.type === 'trello-card' && dragState.taskId === task.id}
                    />
                ))}
            </ul>
        </section>
    )
}
