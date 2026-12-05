
import { useState, useRef, useEffect, useCallback } from 'react'
import { GroupPreview } from './GroupPreview.jsx'
import { addGroup, moveGroup } from '../store/actions/board.actions.js'
import { showErrorMsg } from '../services/event-bus.service.js'
import PropTypes from 'prop-types'
import { dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine'
import { autoScrollForElements, autoScrollWindowForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element'


export function GroupList({ groups, labels = [], boardId }) {
    const [isAddingGroup, setIsAddingGroup] = useState(false)
    const [newGroupTitle, setNewGroupTitle] = useState('')
    const addGroupRef = useRef(null)
    const boardGroupsRef = useRef(null)
    const groupListRef = useRef(null)
    const isSavingGroupRef = useRef(false)
    const [draggingGroupId, setDraggingGroupId] = useState(null)
    const [groupDropIndicator, setGroupDropIndicator] = useState(null)

    const onGroupDragStart = useCallback(groupId => {
        setDraggingGroupId(groupId)
    }, [])

    const onGroupDragEnd = useCallback(() => {
        setDraggingGroupId(null)
        setGroupDropIndicator(null)
    }, [])

    const onMoveGroup = useCallback(async (draggedGroupId, targetGroupId, position) => {
        if (!draggedGroupId || !targetGroupId || draggedGroupId === targetGroupId) return

        try {
            await moveGroup(boardId, draggedGroupId, targetGroupId, position)
        } catch (err) {
            console.error('Failed to move group:', err)
            showErrorMsg('Could not move list')
        } finally {
            onGroupDragEnd()
        }
    }, [boardId, onGroupDragEnd])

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

                    setGroupDropIndicator(destination)
                },
                onDragLeave: () => setGroupDropIndicator(null),
                onDrop: ({ source, location, self }) => {
                    if (location.current.dropTargets[0]?.element !== self.element) return

                    const destination = getGroupDropDestination(
                        groupList,
                        source.data.groupId,
                        location.current.input.clientX
                    )

                    if (destination) {
                        onMoveGroup(
                            source.data.groupId,
                            destination.groupId,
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
                onDrag: ({ location, self }) => {
                    if (location.current.dropTargets[0]?.element !== self.element) return

                    const rect = groupItem.getBoundingClientRect()
                    const position = location.current.input.clientX < rect.left + rect.width / 2
                        ? 'before'
                        : 'after'

                    setGroupDropIndicator({ groupId, position })
                },
                onDragLeave: () => {
                    setGroupDropIndicator(previous =>
                        previous?.groupId === groupId ? null : previous
                    )
                },
                onDrop: ({ source, location, self }) => {
                    if (location.current.dropTargets[0]?.element !== self.element) return

                    const rect = groupItem.getBoundingClientRect()
                    const position = location.current.input.clientX < rect.left + rect.width / 2
                        ? 'before'
                        : 'after'

                    onMoveGroup(source.data.groupId, groupId, position)
                },
            }))
        })

        return combine(...cleanups)
    }, [groups, onMoveGroup])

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
        <section className="board-groups" ref={boardGroupsRef}>

            <ul
                ref={groupListRef}
                className="group-list"
            >

                {groups.map(group => (
                    <li
                        key={group.id}
                        data-group-id={group.id}
                        className={[
                            draggingGroupId === group.id ? 'group-dragging' : '',
                            groupDropIndicator?.groupId === group.id
                                ? `group-drop-${groupDropIndicator.position}`
                                : '',
                        ].filter(Boolean).join(' ')}
                    >
                        <GroupPreview
                            group={group}
                            labels={labels}
                            boardId={boardId}
                            onGroupDragStart={onGroupDragStart}
                            onGroupDragEnd={onGroupDragEnd}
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
        const rect = groupItem.getBoundingClientRect()
        return clientX < rect.left + rect.width / 2
    })

    if (targetItem) {
        return {
            groupId: targetItem.dataset.groupId,
            position: 'before',
        }
    }

    const lastGroupItem = groupItems[groupItems.length - 1]
    if (!lastGroupItem) return null

    return {
        groupId: lastGroupItem.dataset.groupId,
        position: 'after',
    }
}

GroupList.propTypes = {
    groups: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
    })).isRequired,
    labels: PropTypes.array,
    boardId: PropTypes.string.isRequired,
}
