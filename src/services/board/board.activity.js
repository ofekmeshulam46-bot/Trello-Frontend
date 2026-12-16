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

export function createGroupActivity(txt, group) {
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
        }
    }
}

export function getTaskActivity(group, task, changes, members = [], labels = []) {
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
            getMemberChangeText(members, prev || [], next || []),

        labelIds: (prev, next) =>
            getLabelChangeText(labels, prev || [], next || []),

        isDone: (prev, next) =>
            Boolean(prev) !== Boolean(next)
                ? next
                    ? 'marked this card as complete'
                    : 'marked this card as incomplete'
                : null,

        checklists: (prev, next) =>
            getChecklistChangeText(prev || [], next || []),

        attachments: (prev, next) =>
            getAttachmentChangeText(prev || [], next || []),

        style: (prev, next) =>
            getCoverChangeText(prev || {}, next || {})
    }

    const change = getEntityChange(task, changes, rules)
        || getDateChangeText(task, changes)

    if (!change) return null

    const { txt, imageUrl } = typeof change === 'string'
        ? { txt: change }
        : change

    const activity = createTaskActivity(txt, group, { ...task, ...changes })

    if (imageUrl) activity.imageUrl = imageUrl
    return activity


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
    const added = getChangedNames(members, prevIds, nextIds, '_id', member => member.fullname)
    const removed = getChangedNames(members, nextIds, prevIds, '_id', member => member.fullname)

    if (added) return `added ${added} to this card`
    if (removed) return `removed ${removed} from this card`

    return null
}

function getLabelChangeText(labels, prevIds, nextIds) {
    const added = getChangedNames(
        labels, prevIds, nextIds, 'id',
        label => label.title || label.color)

    const removed = getChangedNames(
        labels, nextIds, prevIds, 'id',
        label => label.title || label.color)

    if (added) return `added label ${added}`
    if (removed) return `removed label ${removed}`

    return null
}

function getChangedNames(items, prevIds, nextIds, idKey, getName) {
    return items.filter(item => nextIds.includes(item[idKey]) &&
        !prevIds.includes(item[idKey])).map(getName).join(', ')
}


function getDateChangeText(task, changes) {
    const dateFields = {
        startDate: 'start date',
        dueDate: 'due date',
        dueTime: 'due time'
    }

    return Object.entries(dateFields)
        .filter(([field]) => field in changes &&
            (task[field] || '') !== (changes[field] || ''))
        .map(([field, name]) => changes[field]
            ? `set ${name} to ${changes[field]}`
            : `removed the ${name}`
        )
        .join('; ')
}


function getChecklistChangeText(prev, next) {
    const added = next.find(item => !prev.some(old => old.id === item.id))
    if (added) return `added checklist "${added.title}"`

    const removed = prev.find(item => !next.some(current => current.id === item.id))
    if (removed) return `removed checklist "${removed.title}"`

    const renamed = next.find(item =>
        prev.some(old =>
            old.id === item.id && old.title !== item.title
        ))

    if (renamed) return `renamed checklist to "${renamed.title}"`
    return null
}

function getAttachmentChangeText(prev, next) {
    const added = next.find(item =>
        !prev.some(old => old.id === item.id)
    )

    const removed = prev.find(item =>
        !next.some(current => current.id === item.id)
    )

    if (added) {
        const isImage = ['jpg', 'jpeg', 'png', 'webp']
            .includes(added.format?.toLowerCase())

        return {
            txt: `attached "${added.originalName || added.url || 'attachment'}"`,
            imageUrl: isImage
                ? added.url || added.secure_url
                : null
        }
    }

    if (removed)
        return `removed attachment "${removed.originalName || removed.url || 'attachment'}"`

    return null
}

function getCoverChangeText(prev, next) {
    const prevCover = prev.backgroundImage || ''
    const nextCover = next.backgroundImage || ''

    if (prevCover === nextCover) return null

    if (!prevCover) return 'added a cover'
    if (!nextCover) return 'removed the cover'

    return 'changed the cover'
}