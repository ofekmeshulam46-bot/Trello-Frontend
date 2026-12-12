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

export function getTaskActivity(group, task, changes, members = []) {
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

    if ('memberIds' in changes) {
    const prevIds = task.memberIds || []
    const nextIds = changes.memberIds || []

    const added = getChangedMemberNames(members, prevIds, nextIds)
    const removed = getChangedMemberNames(members, nextIds, prevIds)

    if (added) {
        return createTaskActivity(
            `added ${added} to this card`, group, task
        )
    }

    if (removed) {
        return createTaskActivity(
            `removed ${removed} from this card`, group, task
        )
    }
}

    return null
}

function getChangedMemberNames(members, prevIds, nextIds) {
    return members
        .filter(member =>
            nextIds.includes(member._id) &&
            !prevIds.includes(member._id)
        )
        .map(member => member.fullname)
        .join(', ')
}