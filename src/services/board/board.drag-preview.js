export function createBoardDragPreview(element, input) {
    const rect = element.getBoundingClientRect()
    const preview = element.cloneNode(true)
    const offsetX = input.clientX - rect.left
    const offsetY = input.clientY - rect.top
    const container = document.createElement('div')

    preview.classList.remove('group-dragging', 'task-dragging')
    preview.classList.add('board-drag-preview')
    preview.removeAttribute('draggable')
    preview.style.width = `${rect.width}px`
    preview.style.height = `${rect.height}px`

    container.classList.add('board-details', 'board-drag-preview-container')
    container.appendChild(preview)
    document.body.appendChild(container)

    function update(pointer) {
        container.style.transform = `translate3d(${pointer.clientX - offsetX}px, ${pointer.clientY - offsetY}px, 0)`
    }

    function handleDrag(ev) {
        update(ev)
    }

    document.addEventListener('drag', handleDrag, true)
    update(input)

    return {
        destroy() {
            document.removeEventListener('drag', handleDrag, true)
            container.remove()
        },
    }
}
