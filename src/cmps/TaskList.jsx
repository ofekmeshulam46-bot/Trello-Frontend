import { useCallback, useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { draggable, dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine'
import { autoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element'
import { showErrorMsg } from '../services/event-bus.service.js'
import { moveTask, transferTask } from '../store/actions/board.actions.js'
import { TaskPreview } from './TaskPreview.jsx'

export function TaskList({ tasks = [], labels = [], boardId, groupId }) {
    const groupCardsRef = useRef(null)
    const taskListRef = useRef(null)
    const [dropIndicator, setDropIndicator] = useState(null)
    const [draggingTaskId, setDraggingTaskId] = useState(null)

    const onDropTask = useCallback(async (sourceData, targetTaskId, position) => {
        const { taskId, groupId: sourceGroupId } = sourceData
        if (
            typeof taskId !== 'string' ||
            typeof sourceGroupId !== 'string' ||
            taskId === targetTaskId
        ) return

        try {
            if (sourceGroupId === groupId) {
                if (targetTaskId) {
                    await moveTask(boardId, groupId, taskId, targetTaskId, position)
                } else {
                    const lastTask = tasks[tasks.length - 1]
                    if (!lastTask || lastTask.id === taskId) return

                    await moveTask(boardId, groupId, taskId, lastTask.id, 'after')
                }
                return
            }

            let insertBeforeTaskId = targetTaskId
            if (targetTaskId && position === 'after') {
                const targetIndex = tasks.findIndex(task => task.id === targetTaskId)
                insertBeforeTaskId = tasks[targetIndex + 1]?.id ?? null
            }

            await transferTask(
                boardId,
                sourceGroupId,
                groupId,
                taskId,
                insertBeforeTaskId
            )
        } catch (err) {
            console.error('Failed to move task:', err)
            showErrorMsg('Could not move card')
        } finally {
            setDropIndicator(null)
        }
    }, [boardId, groupId, tasks])

    useEffect(() => {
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
                onDrag: ({ location, self }) => {
                    if (location.current.dropTargets[0]?.element !== self.element) return

                    const destination = getTaskDropDestination(
                        taskList,
                        location.current.input.clientY
                    )

                    setDropIndicator(previous =>
                        previous?.taskId === destination.taskId &&
                        previous?.position === destination.position
                            ? previous
                            : destination
                    )
                },
                onDragLeave: () => setDropIndicator(null),
                onDrop: ({ source, location, self }) => {
                    if (location.current.dropTargets[0]?.element !== self.element) return

                    const destination = getTaskDropDestination(
                        taskList,
                        location.current.input.clientY
                    )

                    onDropTask(
                        source.data,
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
                    onDragStart: () => setDraggingTaskId(taskId),
                    onDrop: () => {
                        setDraggingTaskId(null)
                        setDropIndicator(null)
                    },
                }),
                dropTargetForElements({
                    element: taskItem,
                    canDrop: ({ source }) => source.data.type === 'task',
                    getData: () => ({
                        type: 'task-card',
                        taskId,
                        groupId,
                    }),
                    onDrag: ({ location, self }) => {
                        if (location.current.dropTargets[0]?.element !== self.element) return

                        const rect = taskItem.getBoundingClientRect()
                        const position = location.current.input.clientY < rect.top + rect.height / 2
                            ? 'before'
                            : 'after'

                        setDropIndicator(previous =>
                            previous?.taskId === taskId && previous?.position === position
                                ? previous
                                : { taskId, position }
                        )
                    },
                    onDragLeave: () => {
                        setDropIndicator(previous =>
                            previous?.taskId === taskId ? null : previous
                        )
                    },
                    onDrop: ({ source, location, self }) => {
                        if (location.current.dropTargets[0]?.element !== self.element) return

                        const rect = taskItem.getBoundingClientRect()
                        const position = location.current.input.clientY < rect.top + rect.height / 2
                            ? 'before'
                            : 'after'

                        onDropTask(source.data, taskId, position)
                    },
                })
            )
        })

        return combine(...cleanups)
    }, [groupId, onDropTask, tasks])

    const groupCardsClassName = [
        'group-cards',
        dropIndicator?.position === 'empty' ? 'drop-empty' : '',
    ].filter(Boolean).join(' ')

    return (
        <section className={groupCardsClassName} ref={groupCardsRef}>
            <ul className="task-list" ref={taskListRef}>
                {tasks.map(task => (
                    <li
                        key={task.id}
                        data-task-id={task.id}
                        className={[
                            dropIndicator?.taskId === task.id
                                ? `drop-${dropIndicator.position}`
                                : '',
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
        const rect = taskItem.getBoundingClientRect()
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
}
