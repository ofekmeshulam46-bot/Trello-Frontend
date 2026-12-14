import { useEffect, useState, useRef } from "react"
import { useSelector } from "react-redux"
import { useNavigate, useParams } from "react-router-dom"
import { saveBoard, saveTask } from "../store/actions/board.actions.js"
import { makeId } from "../services/util.service.js"
import { TaskDescription } from "../cmps/task/TaskDescription.jsx"
import { TaskDates } from "../cmps/task/TaskDates.jsx"
import { TaskLabels } from "../cmps/task/TaskLabels.jsx"
import { TaskMembers } from "../cmps/task/TaskMembers.jsx"
import { TaskHeader } from "../cmps/task/TaskHeader.jsx"
import { TaskAddMenu } from "../cmps/task/TaskAddMenu.jsx"
import { TaskChecklists } from "../cmps/task/TaskChecklists.jsx"
import { TaskActivity } from "../cmps/task/TaskActivity.jsx"
import { TaskTitle } from "../cmps/task/TaskTitle.jsx"
import { TaskPriority } from "../cmps/task/TaskPriority.jsx"
import { AttachmentIcon } from "../assets/icons/task-icons.jsx"
import { TaskUpload } from "../cmps/task/TaskUpload.jsx"
import { TaskAttachments } from "../cmps/task/TaskAttachments.jsx"
import { TaskChecklistAdd } from "../cmps/task/TaskChecklistAdd.jsx"
import { getTaskActivity } from '../services/board/board.activity.js'


export function TaskDetails() {
    const [saveError, setSaveError] = useState('')
    const [isOpen, setIsOpen] = useState(false)
    const [activeChecklistId, setActiveChecklistId] = useState('')
    const [isDatesOpen, setIsDatesOpen] = useState(false)
    const [isLabelsOpen, setIsLabelsOpen] = useState(false)
    const [isMembersOpen, setIsMembersOpen] = useState(false)
    const [isChecklistOpen, setIsChecklistOpen] = useState(false)

    const navigate = useNavigate()
    const { boardId, taskId } = useParams()
    const board = useSelector(storeState => storeState.boardModule.board)
    const loggedInUser = useSelector(storeState => storeState.userModule.user)

    const group = board?.groups.find(group =>
        group.tasks.some(task => task.id === taskId)
    )
    const task = group?.tasks.find(task => task.id === taskId)
    const hasTaskDates = Boolean(task?.dueDate || task?.startDate)

    const activities = (board?.activities || []).filter(activity => activity.task?.id === taskId)

    const comments = task?.comments || []
    const checklists = task?.checklists || []

    const uploadTriggerRef = useRef(null)
    const datesTriggerRef = useRef(null)
    const labelsTriggerRef = useRef(null)
    const membersTriggerRef = useRef(null)
    const checklistTriggerRef = useRef(null)

    useEffect(() => {
        function onKeyDown(ev) {
            if (ev.key !== 'Escape') return

            if (isDatesOpen) {
                setIsDatesOpen(false)
                return
            }

            navigate(`/board/${boardId}`)
        }

        window.addEventListener('keydown', onKeyDown)

        return () => window.removeEventListener('keydown', onKeyDown)
    }, [boardId, navigate, isDatesOpen])

    function onClose() {
        navigate(`/board/${boardId}`)
    }

    async function onSaveFields(fields) {
        if (!task || !group) return false
        setSaveError('')
        try {
            const activity = getTaskActivity(
                group, task, fields,
                board.members || [],
                board.labels || [])

            console.log('fields:', fields, 'activity:', activity)
            await saveTask(boardId, group.id, task.id, fields, activity)
            return true
        } catch (err) {
            console.error('Unable to save task details', err)
            setSaveError('Unable to save your changes. Please try again.')
            return false
        }
    }

    async function onSaveField(field, value) {
        return onSaveFields({ [field]: value })
    }

    async function onUpload(fileData) {
        if (!task || !group) return false
        if (!fileData) return false
        const newAttachment = {
            id: makeId(),
            ...fileData // מכיל url, originalName, format, resourceType, createdAt
        }
        const updatedAttachments = [newAttachment, ...(task.attachments || [])]

        const fields = { attachments: updatedAttachments }

        const imageUrl = fileData.url || fileData.secure_url

        const isImage = ['jpg', 'jpeg', 'png', 'webp'].includes(
            fileData.format?.toLowerCase()
        )

        if (isImage && imageUrl && !task.style?.backgroundImage && !task.style?.backgroundColor) {
            fields.style = {
                ...task.style,
                backgroundImage: imageUrl
            }
        }

        const isSaved = await onSaveFields(fields)

        if (isSaved) setIsOpen(false)
        return isSaved
    }

    function onSaveChecklists(updatedChecklists) {
        return onSaveField('checklists', updatedChecklists)
    }

    async function onAttachLink(linkData) {
        if (!task || !group) return false
        const newAttachment = {
            id: makeId(),
            ...linkData,
            createdAt: Date.now(),
        }
        const updatedAttachments = [...(task.attachments || []), newAttachment]
        const isSaved = await onSaveField('attachments', updatedAttachments)
        if (isSaved) setIsOpen(false)
        return isSaved
    }



    async function onRemoveAttachment(attachmentIdx) {
        const removedAttachment = task.attachments?.[attachmentIdx]
        if (!removedAttachment) return false

        const attachments = (task.attachments || []).filter(
            (_, idx) => idx !== attachmentIdx
        )

        const fields = { attachments }

        const removedUrl = removedAttachment.url || removedAttachment.secure_url

        if (removedUrl && removedUrl === task.style?.backgroundImage) {
            fields.style = {
                ...task.style,
                backgroundImage: ''
            }
        }

        return onSaveFields(fields)
    }



    async function onCreateLabel(labelData) {
        if (!board || !task || !group) return false
        const label = { ...labelData, id: makeId() }
        const updatedBoard = {
            ...board,
            labels: [...(board.labels || []), label],
            groups: board.groups.map(boardGroup => boardGroup.id !== group.id
                ? boardGroup
                : {
                    ...boardGroup,
                    tasks: boardGroup.tasks.map(boardTask => boardTask.id !== task.id
                        ? boardTask
                        : {
                            ...boardTask,
                            labelIds: [...(boardTask.labelIds || []), label.id],
                        })
                })
        }

        setSaveError('')
        try {
            await saveBoard(updatedBoard)
            return true
        } catch (err) {
            console.error('Unable to create task label', err)
            setSaveError('Unable to create label. Please try again.')
            return false
        }
    }

    async function onAddComment(commentText) {
        const text = commentText.trim()
        if (!text || !task || !group) return false

        if (!loggedInUser?._id) {
            setSaveError('Please log in to add a comment.')
            return false
        }

        const newComment = {
            id: makeId(),
            title: text,
            createdAt: Date.now(),
            byMember: {
                _id: loggedInUser._id,
                fullname: loggedInUser.fullname,
                imgUrl: loggedInUser.imgUrl
            }
        }

        return onSaveFields({
            comments: [...(task.comments || []), newComment]
        })
    }

    const activityItems = [
        ...comments.map(item => ({ ...item, txt: item.title, type: 'comment' })),
        ...activities.map(item => ({ ...item, type: 'activity' }))
    ].sort((a, b) => b.createdAt - a.createdAt)

    if (!task) return null

    function onSelectCoverColor(color) {
        console.log('Selected cover color:', color)

        return onSaveField('style', {
            ...task.style,
            backgroundColor: color,
            backgroundImage: '',
        })
    }

    function onRemoveCover() {
        return onSaveField('style', {
            ...task.style,
            backgroundColor: '',
            backgroundImage: '',
        })
    }

    function onOpenUpload(ev) {
        const isSameTrigger =
            uploadTriggerRef.current === ev.currentTarget

        uploadTriggerRef.current = ev.currentTarget

        setIsOpen(isOpen && isSameTrigger ? false : true)
    }

    function onOpenAttachment(trigger) {
    uploadTriggerRef.current = trigger
    setIsOpen(true)
}

    function onOpenDates(trigger) {
        datesTriggerRef.current = trigger
        setIsDatesOpen(true)
    }

    function onOpenLabels(trigger) {
        labelsTriggerRef.current = trigger
        setIsLabelsOpen(true)
    }

    function onOpenMembers(trigger) {
        membersTriggerRef.current = trigger
        setIsMembersOpen(true)
    }

    function onOpenChecklist(trigger) {
        checklistTriggerRef.current = trigger
        setActiveChecklistId('')
        setIsChecklistOpen(true)
    }

    return (
        <div
            className="modal-backdrop task-details-modal"
            onPointerDown={ev => {
                if (ev.defaultPrevented || ev.target !== ev.currentTarget) return

                if (isDatesOpen) {
                    setIsDatesOpen(false)
                    return
                }

                onClose()
            }}
        >
            <div className="modal-dialog" role="dialog" aria-modal="true" aria-label="Task details">
                <div className="modal-header">
                    <TaskHeader
                        task={task}
                        group={group}
                        onClose={onClose}
                        onRemoveCover={onRemoveCover}
                        onSelectCoverColor={onSelectCoverColor}
                    />
                </div>

                <div className="modal-body">
                    <main className="modal-main-column">
                        <div className="modal-main-header">
                            <TaskTitle
                                savedTitle={task.title || ''}
                                onSaveTitle={title => onSaveField('title', title)}
                                isDone={!!task.isDone}
                                onToggleComplete={() => onSaveField('isDone', !task.isDone)}
                            />
                        </div>


                        <div className="modal-main-content">
                            <div className="modal-action-pills" role="group" aria-label="Task actions">
                                <TaskAddMenu
                                    onSelectDates={onOpenDates}
                                    onSelectLabels={onOpenLabels}
                                    onSelectMembers={onOpenMembers}
                                    onSelectChecklist={onOpenChecklist}
                                    onSelectAttachment={onOpenAttachment}
                                />
                                {!hasTaskDates && (
                                    <TaskDates
                                        compact
                                        dueDate={task.dueDate || ''}
                                        startDate={task.startDate || ''}
                                        dueTime={task.dueTime || ''}
                                        recurring={task.recurring || 'never'}
                                        reminder={task.reminder || '1d'}
                                        onChange={onSaveFields}
                                        isOpen={isDatesOpen}
                                        setIsOpen={setIsDatesOpen}
                                        triggerRef={datesTriggerRef}
                                    />
                                )}
                                <TaskChecklistAdd
                                    checklists={checklists}
                                    onSave={onSaveChecklists}
                                    onOpen={() => setActiveChecklistId('')}
                                    onCreated={setActiveChecklistId}
                                    isAddChecklistOpen={isChecklistOpen}
                                    setIsAddChecklistOpen={setIsChecklistOpen}
                                    triggerRef={checklistTriggerRef}
                                />

                                <div className="task-attachment-menu-anchor">
                                    <button
                                        className="task-toolbar-button"
                                        type="button"
                                        aria-label="Attachment"
                                        title="Attachment"
                                        aria-haspopup="dialog"
                                        aria-expanded={isOpen}
                                        onClick={onOpenUpload}

                                    >
                                        <span aria-hidden="true">{AttachmentIcon}</span>
                                        Attachment
                                    </button>
                                    {isOpen && (
                                        <TaskUpload
                                            onUpload={onUpload}
                                            onAttachLink={onAttachLink}
                                            onClose={() => setIsOpen(false)}
                                            triggerRef={uploadTriggerRef}
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="modal-task-fields">
                                <TaskMembers
                                    members={board?.members || []}
                                    memberIds={task.memberIds || []}
                                    onChange={memberIds => onSaveField('memberIds', memberIds)}
                                    isOpen={isMembersOpen}
                                    setIsOpen={setIsMembersOpen}
                                    triggerRef={membersTriggerRef}
                                />
                                <TaskLabels
                                    labels={board?.labels || []}
                                    labelIds={task.labelIds || []}
                                    onChange={labelIds => onSaveField('labelIds', labelIds)}
                                    onCreateLabel={onCreateLabel}
                                    isOpen={isLabelsOpen}
                                    setIsOpen={setIsLabelsOpen}
                                    triggerRef={labelsTriggerRef}
                                />
                                {hasTaskDates && (
                                    <TaskDates
                                        dueDate={task.dueDate || ''}
                                        startDate={task.startDate || ''}
                                        dueTime={task.dueTime || ''}
                                        recurring={task.recurring || 'never'}
                                        reminder={task.reminder || '1d'}
                                        onChange={onSaveFields}
                                        isOpen={isDatesOpen}
                                        setIsOpen={setIsDatesOpen}
                                        triggerRef={datesTriggerRef}
                                    />
                                )}
                            </div>

                            <TaskDescription
                                savedDescription={task.description || ''}
                                onSaveDescription={description => onSaveField('description', description)}
                            />
                            <TaskAttachments
                                attachments={task.attachments || []}
                                coverUrl={task.style?.backgroundImage || ''}
                                onRemoveAttachment={onRemoveAttachment}
                                onOpenUpload={onOpenUpload}
                                onSetCover={url => onSaveField('style', {
                                    ...task.style,
                                    backgroundImage: url,
                                    backgroundColor: '',
                                })}
                            />

                            <TaskPriority
                                priority={task.priority || ''}
                                onChange={priority => onSaveField('priority', priority)}
                            />

                            <TaskChecklists
                                checklists={checklists}
                                onSave={onSaveChecklists}
                                activeChecklistId={activeChecklistId}
                                setActiveChecklistId={setActiveChecklistId}
                            />




                        </div>

                    </main>

                    <aside className="modal-sidebar-column">
                        <TaskActivity
                            activityItems={activityItems}
                            onAddComment={onAddComment}
                            saveError={saveError}
                        />
                    </aside>
                </div>
            </div>

            <div className="modal-floating-dock" aria-hidden="true" />
        </div>
    )
}