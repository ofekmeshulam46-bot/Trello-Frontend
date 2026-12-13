
import { httpService } from '../http.service.js'

export const boardService = {
    query,
    getById,
    save,
    remove,
    saveTask,
    addActivity,
    addBoardMember,
    removeBoardMember,
}

function query(filterBy = {}) {
    return httpService.get('board', filterBy)
}

function getById(boardId) {
    return httpService.get(`board/${boardId}`)
}

function save(board, activity = null) {
    if (activity) {
        const { activities, ...boardToSave } = board
        board = {...boardToSave, activity}
    }
    if (board._id) {
        return httpService.put(`board/${board._id}`, board)
    }
    console.log('board', board)
    return httpService.post('board', board)
}

function remove(boardId) {
    return httpService.delete(`board/${boardId}`)
}

async function addBoardMember(boardId, user) {
    const board = await getById(boardId)
    if (!board) throw new Error('Board not found')

    const members = board.members || []

    if (members.some(member => member._id === user._id)) {
        return board
    }

    const newMember = {
        _id: user._id,
        fullname: user.fullname,
        imgUrl: user.imgUrl
    }

    return save({
        ...board,
        members: [...members, newMember]
    })
}

async function removeBoardMember(boardId, userId) {
    const board = await getById(boardId)
    if (!board) throw new Error('Board not found')

    const members = board.members.filter(member => member._id !== userId)
    const groups = board.groups.map(group => ({
        ...group,
        tasks: group.tasks.map(task => ({
            ...task,
            memberIds: (task.memberIds || []).filter(id => id !== userId)
        }))
    }))
    return save({
        ...board,
        members,
        groups
    })
}


async function saveTask(boardId, groupId, taskId, changes, activity = null) {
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

    const { activities, ...boardToSave } = board

    return save(activity
        ? { ...boardToSave, activity }
        : boardToSave
    )
}

async function addActivity(boardId, activity) {
    const board = await getById(boardId)
    const { activities, ...boardToSave } = board



    return save({...boardToSave, activity})
}
