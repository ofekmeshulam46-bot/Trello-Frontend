import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { draggable, dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine'
import { autoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element'
import { disableNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/utils/disable-native-drag-preview'
import { getDragLayoutRect } from '../services/board/board.drag-and-drop.js'
import { TaskPreview } from './TaskPreview.jsx'

export function TaskList({
    tasks = [],
    labels = [],
    boardId,
    groupId,
    draggingTaskId,
    onTaskDragStart,
    onTaskDragEnd,
    onDropTask,
    onPreviewTaskMove,
    isFilterActive = false,
}) {
    const groupCardsRef = useRef(null)
    const taskListRef = useRef(null)

    useEffect(() => {
        if (isFilterActive) return
        const groupCards = groupCardsRef.current
        const taskList = taskListRef.current
        if (!groupCards || !taskList) return

        const cleanups = [
            autoScrollForElements({
                element: groupCards,
                canScroll: ({ source }) => source.data.type === 'task',
            }),
            dropTargetForElements({
                element: groupCards,
                canDrop: ({ source }) => source.data.type === 'task',
                getData: () => ({ type: 'task-list', groupId }),
                onDrag: ({ source, location, self }) => {
                    if (location.current.dropTargets[0]?.element !== self.element) return

                    const destination = getTaskDropDestination(
                        taskList,
                        location.current.input.clientY
                    )

                    onPreviewTaskMove(
                        source.data,
                        groupId,
                        destination.taskId,
                        destination.position
                    )
                },
                onDrop: ({ source, location, self }) => {
                    if (location.current.dropTargets[0]?.element !== self.element) return

                    const destination = getTaskDropDestination(
                        taskList,
                        location.current.input.clientY
                    )

                    onDropTask(
                        source.data,
                        groupId,
                        destination.taskId,
                        destination.position
                    )
                },
            }),
        ]

        const taskItems = Array.from(
            taskList.querySelectorAll(':scope > li[data-task-id]')
        )

        taskItems.forEach(taskItem => {
            const taskId = taskItem.dataset.taskId

            cleanups.push(
                draggable({
                    element: taskItem,
                    getInitialData: () => ({
                        type: 'task',
                        taskId,
                        groupId,
                    }),
                    onGenerateDragPreview: ({ nativeSetDragImage }) => {
                        disableNativeDragPreview({ nativeSetDragImage })
                    },
                    onDragStart: () => onTaskDragStart(taskId),
                    onDrop: onTaskDragEnd,
                }),
                dropTargetForElements({
                    element: taskItem,
                    canDrop: ({ source }) => source.data.type === 'task',
                    getData: () => ({
                        type: 'task-card',
                        taskId,
                        groupId,
                    }),
                    onDrag: ({ source, location, self }) => {
                        if (location.current.dropTargets[0]?.element !== self.element) return

                        const rect = getDragLayoutRect(taskItem)
                        const position = location.current.input.clientY < rect.top + rect.height / 2
                            ? 'before'
                            : 'after'

                        onPreviewTaskMove(
                            source.data,
                            groupId,
                            taskId,
                            position
                        )
                    },
                    onDrop: ({ source, location, self }) => {
                        if (location.current.dropTargets[0]?.element !== self.element) return

                        const rect = getDragLayoutRect(taskItem)
                        const position = location.current.input.clientY < rect.top + rect.height / 2
                            ? 'before'
                            : 'after'

                        onDropTask(source.data, groupId, taskId, position)
                    },
                })
            )
        })

        return combine(...cleanups)
    }, [
        groupId,
        onDropTask,
        onPreviewTaskMove,
        onTaskDragEnd,
        onTaskDragStart,
        tasks,
        isFilterActive,
    ])

    return (
        <section className="cards-group" ref={groupCardsRef}>
            <ul className="task-list" ref={taskListRef}>
                {tasks.map(task => (
                    <li
                        key={task.id}
                        data-task-id={task.id}
                        className={[
                            draggingTaskId === task.id ? 'task-dragging' : '',
                        ].filter(Boolean).join(' ')}
                    >
                        <TaskPreview
                            task={task}
                            labels={labels}
                            boardId={boardId}
                            groupId={groupId}
                        />
                    </li>
                ))}
            </ul>
        </section>
    )
}

function getTaskDropDestination(taskList, clientY) {
    const taskItems = Array.from(
        taskList.querySelectorAll(':scope > li[data-task-id]')
    )

    const targetItem = taskItems.find(taskItem => {
        const rect = getDragLayoutRect(taskItem)
        return clientY < rect.top + rect.height / 2
    })

    if (targetItem) {
        return {
            taskId: targetItem.dataset.taskId,
            position: 'before',
        }
    }

    const lastTaskItem = taskItems[taskItems.length - 1]
    if (!lastTaskItem) return { taskId: null, position: 'empty' }

    return {
        taskId: lastTaskItem.dataset.taskId,
        position: 'after',
    }
}

TaskList.propTypes = {
    tasks: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
    })).isRequired,
    labels: PropTypes.array,
    boardId: PropTypes.string.isRequired,
    groupId: PropTypes.string.isRequired,
    draggingTaskId: PropTypes.string,
    onTaskDragStart: PropTypes.func.isRequired,
    onTaskDragEnd: PropTypes.func.isRequired,
    onDropTask: PropTypes.func.isRequired,
    onPreviewTaskMove: PropTypes.func.isRequired,
}
