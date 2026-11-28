
import { useState, useRef, useEffect } from 'react'
import { GroupPreview } from './GroupPreview.jsx'
import { addGroup, moveGroup, moveTask, transferTask } from '../store/actions/board.actions.js'
import PropTypes from 'prop-types'
import { draggable, dropTargetForElements, monitorForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine'
import { attachClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge/attach-closest-edge'
import { autoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element'
import { showTrelloDragPreview } from '../services/board/pragmatic-drag-preview.js'
import { getBoardDropIntent } from '../services/board/pragmatic-board-target.js'

function DraggableGroup({ group, labels, boardId, dragState, indicator }) {
    const elementRef = useRef(null)
    const handleRef = useRef(null)
    const [isEditingTitle, setIsEditingTitle] = useState(false)

    useEffect(() => {
        const element = elementRef.current
        const dragHandle = handleRef.current
        if (!element || !dragHandle) return

        const dropTarget = dropTargetForElements({
            element,
            canDrop: ({ source }) => source.data.type === 'trello-group',
            getData: ({ input, element }) => attachClosestEdge(
                { type: 'trello-group-target', groupId: group.id },
                { input, element, allowedEdges: ['left', 'right'] }
            ),
        })

        // Native draggable elements suppress mouse text selection in descendants.
        // Fully unregister header dragging while its title input is open.
        if (isEditingTitle) return dropTarget

        return combine(
            draggable({
                element: dragHandle,
                canDrag: ({ input }) => {
                    const target = document.elementFromPoint(input.clientX, input.clientY)
                    return !(target instanceof Element && target.closest('input, textarea, button, select, a, [contenteditable="true"]'))
                },
                getInitialData: () => ({ type: 'trello-group', groupId: group.id }),
                onGenerateDragPreview: args => showTrelloDragPreview({
                    ...args,
                    source: { ...args.source, element },
                }, 3),
            }),
            dropTarget
        )
    }, [group.id, isEditingTitle])

    return (
        <li
            ref={elementRef}
            data-group-id={group.id}
            className={[
                dragState?.type === 'trello-group' && dragState.groupId === group.id ? 'group-dragging' : '',
                indicator?.groupId === group.id && indicator?.edge === 'left' && dragState?.type === 'trello-group' ? 'group-drop-before' : '',
                indicator?.groupId === group.id && indicator?.edge === 'right' && dragState?.type === 'trello-group' ? 'group-drop-after' : '',
            ].filter(Boolean).join(' ')}
        >
            <GroupPreview
                group={group} labels={labels} boardId={boardId}
                dragHandleRef={handleRef} dragState={dragState} indicator={indicator}
                onTitleEditingChange={setIsEditingTitle}
            />
        </li>
    )
}



export function GroupList({ groups, labels = [], boardId }) {
    const [isAddingGroup, setIsAddingGroup] = useState(false)
    const [newGroupTitle, setNewGroupTitle] = useState('')
    const addGroupRef = useRef(null)
    const isSavingGroupRef = useRef(false)


    const listRef = useRef(null)
    const scrollRef = useRef(null)
    const groupsRef = useRef(groups)
    groupsRef.current = groups
    const [dragState, setDragState] = useState(null)
    const [indicator, setIndicator] = useState(null)

    // One board-wide monitor produces one indicator, avoiding the old issue
    // where two different TaskList components showed blue lines at once.
    useEffect(() => {
        const element = listRef.current
        const scrollElement = scrollRef.current
        if (!element || !scrollElement) return

        function getIntent(args) {
            return getBoardDropIntent({ ...args, groups: groupsRef.current })
        }

        return combine(
            autoScrollForElements({ element: scrollElement }),
            dropTargetForElements({
                element,
                canDrop: ({ source }) => source.data.type === 'trello-group',
                getData: () => ({ type: 'trello-group-container' }),
            }),
            monitorForElements({
                canMonitor: ({ source }) => ['trello-group', 'trello-card'].includes(source.data.type),
                onDragStart: ({ source }) => {
                    setDragState(source.data)
                    setIndicator(null)
                },
                onDrag: ({ source, location }) => {
                    setIndicator(getIntent({ source, location }))
                },
                onDropTargetChange: ({ source, location }) => {
                    setIndicator(getIntent({ source, location }))
                },
                onDrop: async ({ source, location }) => {
                    const intent = getIntent({ source, location })
                    setIndicator(null)
                    setDragState(null)
                    if (!intent) return
                    try {
                        if (source.data.type === 'trello-group') {
                            if (!intent.groupId || intent.groupId === source.data.groupId) return
                            await moveGroup(
                                boardId, source.data.groupId, intent.groupId,
                                intent.edge === 'right' ? 'after' : 'before'
                            )
                            return
                        }

                        const { taskId, sourceGroupId } = source.data
                        const group = groupsRef.current.find(g => g.id === intent.groupId)
                        if (!group) return
                        const tasks = group.tasks || []

                        // Convert the visible edge to the action API's insertion point.
                        let targetTaskId = intent.taskId
                        let edge = intent.edge
                        if (intent.type === 'trello-card-container') {
                            if (!tasks.length) {
                                targetTaskId = null
                            } else if (intent.insertIndex === tasks.length) {
                                targetTaskId = tasks[tasks.length - 1].id
                                edge = 'bottom'
                            } else {
                                targetTaskId = tasks[intent.insertIndex].id
                                edge = 'top'
                            }
                        }

                        if (sourceGroupId === intent.groupId) {
                            if (!targetTaskId || targetTaskId === taskId) return
                            await moveTask(
                                boardId, intent.groupId, taskId, targetTaskId,
                                edge === 'bottom' ? 'after' : 'before'
                            )
                        } else {
                            let insertBeforeId = targetTaskId
                            if (edge === 'bottom' && targetTaskId) {
                                const i = tasks.findIndex(t => t.id === targetTaskId)
                                insertBeforeId = tasks[i + 1]?.id ?? null
                            }
                            await transferTask(
                                boardId, sourceGroupId, intent.groupId, taskId, insertBeforeId
                            )
                        }
                    } catch (err) {
                        console.error('Could not persist Drag & Drop:', err)
                        alert('Could not move the item')
                    }
                },
            })
        )
    }, [boardId])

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
        <section className="board-groups" ref={scrollRef}>

            <ul className="group-list" ref={listRef}>
                {groups.map(group => (
                    <DraggableGroup
                        key={group.id}
                        group={group}
                        labels={labels}
                        boardId={boardId}
                        dragState={dragState}
                        indicator={indicator}
                    />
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

GroupList.propTypes = {
    groups: PropTypes.array.isRequired,
    labels: PropTypes.array,
    boardId: PropTypes.string.isRequired,
}
