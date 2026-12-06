import { extractClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge/extract-closest-edge'

// One authoritative drop position for the whole board. Both highlighting and
// persistence use this result so the indicator agrees with the saved order.
export function getBoardDropIntent({ source, location, groups }) {
    const current = location.current
    const target = current.dropTargets[0]?.data
    if (!target) return null

    const input = current.input
    if (source.data.type === 'trello-card') {
        if (target.type === 'trello-card-target') {
            if (target.taskId === source.data.taskId && target.groupId === source.data.sourceGroupId) return null
            return {
                type: 'trello-card-target', groupId: target.groupId,
                taskId: target.taskId,
                edge: extractClosestEdge(target) || 'top',
            }
        }
        if (target.type !== 'trello-card-container') return null
        const element = current.dropTargets[0]?.element
        const items = [...(element?.querySelectorAll('.task-list > li') || [])]
        const index = items.findIndex(item => {
            const rect = item.getBoundingClientRect()
            return input.clientY < rect.top + rect.height / 2
        })
        const group = groups.find(g => g.id === target.groupId)
        if (!group) return null
        const insertIndex = index === -1 ? group.tasks.length : index
        return {
            type: 'trello-card-container', groupId: target.groupId,
            taskId: group.tasks[insertIndex]?.id || group.tasks[group.tasks.length - 1]?.id || null,
            edge: insertIndex < group.tasks.length ? 'top' : 'bottom',
            insertIndex,
        }
    }

    if (source.data.type !== 'trello-group') return null
    if (target.type === 'trello-group-target') {
        if (target.groupId === source.data.groupId) return null
        return {
            type: 'trello-group-target', groupId: target.groupId,
            edge: extractClosestEdge(target) || 'left',
        }
    }
    if (target.type !== 'trello-group-container') return null
    const element = current.dropTargets[0]?.element
    const items = [...(element?.querySelectorAll(':scope > li[data-group-id]') || [])]
    const index = items.findIndex(item => {
        const rect = item.getBoundingClientRect()
        return input.clientX < rect.left + rect.width / 2
    })
    const insertIndex = index === -1 ? groups.length : index
    return {
        type: 'trello-group-container',
        groupId: groups[insertIndex]?.id || groups[groups.length - 1]?.id || null,
        edge: insertIndex < groups.length ? 'left' : 'right',
    }
}
