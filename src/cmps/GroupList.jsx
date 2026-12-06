
import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react'
import { GroupPreview } from './GroupPreview.jsx'
import {
    addGroup,
    moveGroup,
    moveTask,
    transferTask,
} from '../store/actions/board.actions.js'
import { showErrorMsg } from '../services/event-bus.service.js'
import PropTypes from 'prop-types'
import {
    dropTargetForElements,
    monitorForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine'
import { autoScrollForElements, autoScrollWindowForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element'
import {
    getDragLayoutRect,
    moveTaskBetweenGroups,
    reorderGroups,
    reorderTasks,
} from '../services/board/board.drag-and-drop.js'
import { createBoardDragPreview } from '../services/board/board.drag-preview.js'


export function GroupList({ groups, labels = [], boardId }) {
    const [isAddingGroup, setIsAddingGroup] = useState(false)
    const [newGroupTitle, setNewGroupTitle] = useState('')
    const addGroupRef = useRef(null)
    const boardGroupsRef = useRef(null)
    const groupListRef = useRef(null)
    const isSavingGroupRef = useRef(false)
    const [draggingGroupId, setDraggingGroupId] = useState(null)
    const [draggingTaskId, setDraggingTaskId] = useState(null)
    const [previewGroups, setPreviewGroups] = useState(null)
    const pendingDropRef = useRef(false)
    const pendingMoveRef = useRef(null)
    const groupsRef = useRef(groups)
    const displayedGroupsRef = useRef(groups)
    const dragLayoutRef = useRef(null)

    groupsRef.current = groups
    displayedGroupsRef.current = previewGroups || groups

    const onGroupDragStart = useCallback(groupId => {
        pendingMoveRef.current = null
        setPreviewGroups(groupsRef.current)
        setDraggingGroupId(groupId)
    }, [])

    const onGroupDragEnd = useCallback(() => {
        setDraggingGroupId(null)
    }, [])

    const onMoveGroup = useCallback(async (draggedGroupId, targetGroupId, position) => {
        if (!draggedGroupId || !targetGroupId || draggedGroupId === targetGroupId) return

        pendingDropRef.current = true
        try {
            await moveGroup(boardId, draggedGroupId, targetGroupId, position)
        } catch (err) {
            console.error('Failed to move group:', err)
            showErrorMsg('Could not move list')
        } finally {
            pendingDropRef.current = false
            pendingMoveRef.current = null
            setPreviewGroups(null)
            onGroupDragEnd()
        }
    }, [boardId, onGroupDragEnd])

    const onPreviewGroupMove = useCallback((draggedGroupId, targetGroupId, position) => {
        if (draggedGroupId !== targetGroupId) {
            pendingMoveRef.current = {
                type: 'group',
                targetGroupId,
                position,
            }
        }

        dragLayoutRef.current = {
            type: 'group',
            positions: getDragItemPositions(groupListRef.current, 'group'),
        }

        setPreviewGroups(previous => {
            const currentGroups = previous || groupsRef.current
            const nextGroups = reorderGroups(
                currentGroups,
                draggedGroupId,
                targetGroupId,
                position
            )

            return hasSameGroupOrder(currentGroups, nextGroups)
                ? previous
                : nextGroups
        })
    }, [])

    const onTaskDragStart = useCallback(taskId => {
        pendingMoveRef.current = null
        setPreviewGroups(groupsRef.current)
        setDraggingTaskId(taskId)
    }, [])

    const onTaskDragEnd = useCallback(() => {
        setDraggingTaskId(null)
    }, [])

    const onPreviewTaskMove = useCallback((sourceData, targetGroupId, targetTaskId, position) => {
        const { taskId, groupId: sourceGroupId } = sourceData
        if (typeof taskId !== 'string' || typeof sourceGroupId !== 'string') return

        if (targetTaskId !== taskId) {
            pendingMoveRef.current = {
                type: 'task',
                targetGroupId,
                targetTaskId,
                position,
            }
        }

        dragLayoutRef.current = {
            type: 'task',
            positions: getDragItemPositions(groupListRef.current, 'task'),
        }

        setPreviewGroups(previous => {
            const currentGroups = previous || groupsRef.current
            const currentSourceGroup = currentGroups.find(group =>
                group.tasks.some(task => task.id === taskId)
            )
            const currentSourceGroupId = currentSourceGroup?.id || sourceGroupId
            let nextGroups

            if (currentSourceGroupId === targetGroupId) {
                nextGroups = reorderTasks(
                    currentGroups,
                    targetGroupId,
                    taskId,
                    targetTaskId,
                    position
                )
            } else {
                const targetGroup = currentGroups.find(group => group.id === targetGroupId)
                let insertBeforeTaskId = targetTaskId

                if (targetTaskId && position === 'after') {
                    const targetIndex = targetGroup?.tasks.findIndex(
                        task => task.id === targetTaskId
                    ) ?? -1
                    insertBeforeTaskId = targetGroup?.tasks
                        .slice(targetIndex + 1)
                        .find(task => task.id !== taskId)?.id ?? null
                }

                nextGroups = moveTaskBetweenGroups(
                    currentGroups,
                    currentSourceGroupId,
                    targetGroupId,
                    taskId,
                    insertBeforeTaskId
                )
            }

            return hasSameTaskOrder(currentGroups, nextGroups)
                ? previous
                : nextGroups
        })
    }, [])

    const onDropTask = useCallback(async (sourceData, targetGroupId, targetTaskId, position) => {
        const { taskId, groupId: sourceGroupId } = sourceData
        if (targetTaskId === taskId && pendingMoveRef.current?.type === 'task') {
            targetGroupId = pendingMoveRef.current.targetGroupId
            targetTaskId = pendingMoveRef.current.targetTaskId
            position = pendingMoveRef.current.position
        }

        if (
            typeof taskId !== 'string' ||
            typeof sourceGroupId !== 'string' ||
            taskId === targetTaskId
        ) return

        pendingDropRef.current = true
        try {
            if (sourceGroupId === targetGroupId) {
                if (targetTaskId) {
                    await moveTask(boardId, targetGroupId, taskId, targetTaskId, position)
                } else {
                    const group = displayedGroupsRef.current.find(
                        item => item.id === targetGroupId
                    )
                    const lastTask = group?.tasks
                        .filter(task => task.id !== taskId)
                        .slice(-1)[0]
                    if (lastTask) {
                        await moveTask(boardId, targetGroupId, taskId, lastTask.id, 'after')
                    }
                }
                return
            }

            const targetGroup = displayedGroupsRef.current.find(
                group => group.id === targetGroupId
            )
            let insertBeforeTaskId = targetTaskId

            if (targetTaskId && position === 'after') {
                const targetIndex = targetGroup?.tasks.findIndex(
                    task => task.id === targetTaskId
                ) ?? -1
                insertBeforeTaskId = targetGroup?.tasks
                    .slice(targetIndex + 1)
                    .find(task => task.id !== taskId)?.id ?? null
            }

            await transferTask(
                boardId,
                sourceGroupId,
                targetGroupId,
                taskId,
                insertBeforeTaskId
            )
        } catch (err) {
            console.error('Failed to move task:', err)
            showErrorMsg('Could not move card')
        } finally {
            pendingDropRef.current = false
            pendingMoveRef.current = null
            setPreviewGroups(null)
            setDraggingTaskId(null)
            setDraggingGroupId(null)
        }
    }, [boardId])

    useLayoutEffect(() => {
        const layout = dragLayoutRef.current
        dragLayoutRef.current = null
        if (!layout || !groupListRef.current) return

        const isGroup = layout.type === 'group'
        const selector = isGroup
            ? ':scope > li[data-group-id]'
            : '.task-list > li[data-task-id]'
        const idAttribute = isGroup ? 'groupId' : 'taskId'
        const items = groupListRef.current.querySelectorAll(selector)

        items.forEach(item => {
            const previousRect = layout.positions.get(item.dataset[idAttribute])
            if (!previousRect) return

            item.style.transition = 'none'
            item.style.transform = 'none'
            const rect = item.getBoundingClientRect()
            const x = previousRect.left - rect.left
            const y = previousRect.top - rect.top

            if (Math.abs(x) < 1 && Math.abs(y) < 1) {
                item.style.transition = ''
                item.style.transform = ''
                return
            }

            item.style.transform = `translate3d(${x}px, ${y}px, 0)`
            item.getBoundingClientRect()
            item.style.transition = ''
            item.style.transform = ''
        })
    }, [previewGroups])

    useEffect(() => {
        const scrollContainer = boardGroupsRef.current
        if (!scrollContainer) return

        return combine(
            autoScrollForElements({
                element: scrollContainer,
                canScroll: ({ source }) => source.data.type === 'group' || source.data.type === 'task',
            }),
            autoScrollWindowForElements({
                canScroll: ({ source }) => source.data.type === 'group' || source.data.type === 'task',
            })
        )
    }, [])

    useEffect(() => {
        const groupList = groupListRef.current
        if (!groupList) return

        const cleanups = [
            dropTargetForElements({
                element: groupList,
                canDrop: ({ source }) => source.data.type === 'group',
                getData: () => ({ type: 'group-list' }),
                onDrag: ({ source, location, self }) => {
                    if (location.current.dropTargets[0]?.element !== self.element) return

                    const destination = getGroupDropDestination(
                        groupList,
                        source.data.groupId,
                        location.current.input.clientX
                    )

                    if (destination) {
                        onPreviewGroupMove(
                            source.data.groupId,
                            destination.targetGroupId,
                            destination.position
                        )
                    }
                },
                onDrop: ({ source, location, self }) => {
                    if (location.current.dropTargets[0]?.element !== self.element) return

                    const destination = pendingMoveRef.current?.type === 'group'
                        ? pendingMoveRef.current
                        : getGroupDropDestination(
                            groupList,
                            source.data.groupId,
                            location.current.input.clientX
                        )

                    if (destination) {
                        onMoveGroup(
                            source.data.groupId,
                            destination.targetGroupId,
                            destination.position
                        )
                    }
                },
            })
        ]

        const groupItems = Array.from(
            groupList.querySelectorAll(':scope > li[data-group-id]')
        )

        groupItems.forEach(groupItem => {
            const groupId = groupItem.dataset.groupId

            cleanups.push(dropTargetForElements({
                element: groupItem,
                canDrop: ({ source }) => source.data.type === 'group',
                getData: () => ({ type: 'group', groupId }),
                onDrag: ({ source, location, self }) => {
                    if (location.current.dropTargets[0]?.element !== self.element) return

                    const rect = getDragLayoutRect(groupItem)
                    const position = location.current.input.clientX < rect.left + rect.width / 2
                        ? 'before'
                        : 'after'

                    onPreviewGroupMove(source.data.groupId, groupId, position)
                },
                onDrop: ({ source, location, self }) => {
                    if (location.current.dropTargets[0]?.element !== self.element) return

                    const destination = pendingMoveRef.current?.type === 'group'
                        ? pendingMoveRef.current
                        : {
                            targetGroupId: groupId,
                            position: getGroupDropPosition(
                                groupItem,
                                location.current.input.clientX
                            ),
                        }

                    onMoveGroup(
                        source.data.groupId,
                        destination.targetGroupId,
                        destination.position
                    )
                },
            }))
        })

        return combine(...cleanups)
    }, [groups, onMoveGroup, onPreviewGroupMove])

useEffect(() => {
    let dragPreview

    function finishDrag() {
        dragPreview?.destroy()
        dragPreview = null
        if (!pendingDropRef.current) setPreviewGroups(null)
        if (!pendingDropRef.current) pendingMoveRef.current = null
        setDraggingGroupId(null)
        setDraggingTaskId(null)
    }

    const cleanupMonitor = monitorForElements({
        canMonitor: ({ source }) => source.data.type === 'group' || source.data.type === 'task',
        onDragStart: ({ source, location }) => {
            dragPreview?.destroy()
            dragPreview = createBoardDragPreview(source.element, location.initial.input)
            source.element.addEventListener('dragend', finishDrag, { once: true })
        },
        onDrop: finishDrag,
    })

    return () => {
        dragPreview?.destroy()
        cleanupMonitor()
    }
}, [])


    // useEffect(() => {
    //     let dragPreview

    //     const cleanupMonitor = monitorForElements({
    //         canMonitor: ({ source }) => source.data.type === 'group' || source.data.type === 'task',
    //         onDragStart: ({ source, location }) => {
    //             dragPreview?.destroy()
    //             dragPreview = createBoardDragPreview(source.element, location.initial.input)
    //         },
    //         onDrop: () => {
    //             dragPreview?.destroy()
    //             dragPreview = null
    //             if (!pendingDropRef.current) setPreviewGroups(null)
    //             if (!pendingDropRef.current) pendingMoveRef.current = null
    //             setDraggingGroupId(null)
    //             setDraggingTaskId(null)
    //         },
    //     })

    //     return () => {
    //         dragPreview?.destroy()
    //         cleanupMonitor()
    //     }
    // }, [])

    useEffect(() => {
        if (!isAddingGroup) return

        function handleOutsideClick(ev) {
            if (
                addGroupRef.current &&
                !addGroupRef.current.contains(ev.target) &&
                !ev.target.closest('.add-group')
            ) {
                onCancelAddGroup()
            }
        }

        document.addEventListener('pointerdown', handleOutsideClick)

        return () => {
            document.removeEventListener('pointerdown', handleOutsideClick)
        }
    }, [isAddingGroup])

    function onCancelAddGroup() {
        setIsAddingGroup(false)
        setNewGroupTitle('')
    }

    async function onAddGroup(ev) {
        ev.preventDefault()

        if (isSavingGroupRef.current) return

        const title = newGroupTitle.trim()
        if (!title) return

        isSavingGroupRef.current = true

        try {
            await addGroup(boardId, title)

            setNewGroupTitle('')
            setIsAddingGroup(false)
        } catch (err) {
            console.error('Failed to add group:', err)
            alert('Could not create list')
        } finally {
            isSavingGroupRef.current = false
        }
    }

    return (
        <section
            className={[
                'board-groups',
                draggingGroupId ? 'is-dragging-group' : '',
                draggingTaskId ? 'is-dragging-task' : '',
            ].filter(Boolean).join(' ')}
            ref={boardGroupsRef}
        >

            <ul
                ref={groupListRef}
                className="group-list"
            >

                {(previewGroups || groups).map(group => (
                    <li
                        key={group.id}
                        data-group-id={group.id}
                        className={[
                            draggingGroupId === group.id ? 'group-dragging' : '',
                        ].filter(Boolean).join(' ')}
                    >
                        <GroupPreview
                            group={group}
                            labels={labels}
                            boardId={boardId}
                            draggingTaskId={draggingTaskId}
                            onGroupDragStart={onGroupDragStart}
                            onGroupDragEnd={onGroupDragEnd}
                            onTaskDragStart={onTaskDragStart}
                            onTaskDragEnd={onTaskDragEnd}
                            onDropTask={onDropTask}
                            onPreviewTaskMove={onPreviewTaskMove}
                        />
                    </li>
                ))}

                <li className="add-group">
                    {isAddingGroup ? (
                        <form
                            ref={addGroupRef}
                            className="add-group-form"
                            onSubmit={onAddGroup}
                        >
                            <input
                                type="text"
                                className="add-group-input"
                                placeholder="Enter list title..."
                                value={newGroupTitle}
                                onChange={ev =>
                                    setNewGroupTitle(ev.target.value)
                                }
                                onKeyDown={ev => {
                                    if (ev.key === 'Escape') {
                                        ev.preventDefault()
                                        onCancelAddGroup()
                                    }
                                }}
                                autoFocus
                            />

                            <div className="add-group-actions">
                                <button
                                    type="submit"
                                    className="add-group-submit"
                                    disabled={!newGroupTitle.trim()}
                                >
                                    Add list
                                </button>

                                <button
                                    type="button"
                                    className="add-group-cancel"
                                    onClick={onCancelAddGroup}
                                    aria-label="Cancel adding list"
                                >
                                    ×
                                </button>
                            </div>
                        </form>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setIsAddingGroup(true)}
                        >
                            <span>＋</span> Add another list
                        </button>
                    )}
                </li>
            </ul>
        </section>
    )
}

function getGroupDropDestination(groupList, draggedGroupId, clientX) {
    const groupItems = Array.from(
        groupList.querySelectorAll(':scope > li[data-group-id]')
    ).filter(groupItem => groupItem.dataset.groupId !== draggedGroupId)

    const targetItem = groupItems.find(groupItem => {
        const rect = getDragLayoutRect(groupItem)
        return clientX < rect.left + rect.width / 2
    })

    if (targetItem) {
        return {
            targetGroupId: targetItem.dataset.groupId,
            position: 'before',
        }
    }

    const lastGroupItem = groupItems[groupItems.length - 1]
    if (!lastGroupItem) return null

    return {
        targetGroupId: lastGroupItem.dataset.groupId,
        position: 'after',
    }
}

function getGroupDropPosition(groupItem, clientX) {
    const rect = getDragLayoutRect(groupItem)
    return clientX < rect.left + rect.width / 2 ? 'before' : 'after'
}

function hasSameGroupOrder(firstGroups, secondGroups) {
    return firstGroups.length === secondGroups.length &&
        firstGroups.every((group, index) => group.id === secondGroups[index]?.id)
}

function hasSameTaskOrder(firstGroups, secondGroups) {
    return firstGroups.length === secondGroups.length &&
        firstGroups.every((group, groupIndex) => {
            const nextGroup = secondGroups[groupIndex]
            return group.id === nextGroup?.id &&
                group.tasks.length === nextGroup.tasks.length &&
                group.tasks.every((task, taskIndex) =>
                    task.id === nextGroup.tasks[taskIndex]?.id
                )
        })
}

function getDragItemPositions(groupList, type) {
    if (!groupList) return new Map()

    const isGroup = type === 'group'
    const selector = isGroup
        ? ':scope > li[data-group-id]'
        : '.task-list > li[data-task-id]'
    const idAttribute = isGroup ? 'groupId' : 'taskId'
    const positions = new Map()

    groupList.querySelectorAll(selector).forEach(item => {
        const { left, top } = item.getBoundingClientRect()
        positions.set(item.dataset[idAttribute], { left, top })
    })

    return positions
}

GroupList.propTypes = {
    groups: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
    })).isRequired,
    labels: PropTypes.array,
    boardId: PropTypes.string.isRequired,
}
