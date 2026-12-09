
import { httpService } from '../http.service.js'

export const boardService = {
    query,
    getById,
    save,
    remove,
    saveTask,
    addActivity,
}

function query(filterBy = {}) {
    return httpService.get('board', filterBy)
}

function getById(boardId) {
    return httpService.get(`board/${boardId}`)
}

function save(board) {
    if (board._id) {
        return httpService.put(`board/${board._id}`, board)
    }
console.log('board', board)
    return httpService.post('board', board)
}

function remove(boardId) {
    return httpService.delete(`board/${boardId}`)
}

async function saveTask(boardId, groupId, taskId, changes) {
    const board = await getById(boardId)

    const group = board.groups.find(
        group => group.id === groupId
    )

    if (!group) throw new Error('Group not found')

    if (!group.tasks.some(task => task.id === taskId)) {
        throw new Error('Task not found')
    }

    group.tasks = group.tasks.map(task =>
        task.id === taskId
            ? { ...task, ...changes }
            : task
    )

    return save(board)
}

async function addActivity(boardId, activity) {
    const board = await getById(boardId)

    board.activities = [
        activity,
        ...(board.activities || [])
    ]

    return save(board)
}
