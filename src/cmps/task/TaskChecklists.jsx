import { TaskChecklist } from "./TaskChecklist.jsx"

export function TaskChecklists({
    checklists = [],
    onSave,
    activeChecklistId,
    setActiveChecklistId
}) {

    function onUpdateChecklist(checklistId, changes) {
        const updatedChecklists = checklists.map(checklist =>
            checklist.id === checklistId
                ? { ...checklist, ...changes }
                : checklist
        )

        return onSave(updatedChecklists)
    }

    async function onDeleteChecklist(checklistId) {
        const wasSaved = await onSave(
            checklists.filter(checklist => checklist.id !== checklistId)
        )

        if (wasSaved && activeChecklistId === checklistId) {
            setActiveChecklistId('')
        }
    }

    return (
        <>
            {checklists.map(checklist => (
                <TaskChecklist
                    key={checklist.id}
                    checklist={checklist}
                    onUpdate={changes => onUpdateChecklist(checklist.id, changes)}
                    onDelete={() => onDeleteChecklist(checklist.id)}
                    isAddingItem={activeChecklistId === checklist.id}
                    onStartAdd={() => setActiveChecklistId(checklist.id)}
                    onCancelAdd={() => setActiveChecklistId('')}
                />
            ))}
        </>
    )
}