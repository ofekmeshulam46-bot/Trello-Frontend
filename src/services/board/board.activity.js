import { makeId } from '../util.service.js'
import { userService } from '../user'

export function createTaskActivity(txt, group, task) {
    const user = userService.getLoggedinUser()

    return {
        id: makeId(),
        txt,
        createdAt: Date.now(),
        byMember: {
            _id: user?._id || '',
            fullname: user?.fullname || 'Guest',
            imgUrl: user?.imgUrl || ''
        },
        group: {
            id: group.id,
            title: group.title
        },
        task: {
            id: task.id,
            title: task.title
        }
    }
}

export function getTaskActivity(group, task, changes) {
    if ('title' in changes && changes.title !== task.title) {
        return createTaskActivity(
            `changed the title from "${task.title}" to "${changes.title}"`,
            group,
            { ...task, title: changes.title }
        )
    }

    if ('description' in changes &&
        (changes.description || '') !== (task.description || '')) {
        return createTaskActivity(
            'updated the description',
            group,
            task
        )
    }

    return null
}