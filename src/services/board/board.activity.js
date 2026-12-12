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
    const rules = {
        title: (prev, next) =>
            prev !== next
                ? `changed the title from "${prev}" to "${next}"`
                : null,

        description: (prev, next) =>
            (prev || '') !== (next || '')
                ? 'updated the description'
                : null,

        memberIds: (prev, next) =>
            getMemberChangeText(members, prev || [], next || [])
    }

    const txt = getEntityChange(task, changes, rules)
    return txt
        ? createTaskActivity(txt, group, { ...task, ...changes })
        : null
}

function getEntityChange(entity, changes, rules) {
    for (const [field, getText] of Object.entries(rules)) {
        if (!(field in changes)) continue
        const txt = getText(entity[field], changes[field])
        if (txt) return txt
    }
    return null
}

function getMemberChangeText(members, prevIds, nextIds) {
    const added = getChangedMemberNames(members, prevIds, nextIds)
    const removed = getChangedMemberNames(members, nextIds, prevIds)

    if (added) return `added ${added} to this card`
    if (removed) return `removed ${removed} from this card`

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

