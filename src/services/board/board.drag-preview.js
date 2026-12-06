// Floating copy of the card / list that is being dragged.
//
//   const preview = createBoardDragPreview(source.element, location.initial.input)
//   preview.destroy()   // optional - it also removes itself when the drag ends
//
// Why it is written this way (each point fixes a real problem):
//
// - It is a snapshot (a clone) and never touches `sourceElement` again. When a card moves to
//   another list, React unmounts the original <li>; from then on the browser stops firing `drag`
//   events on window, so anything that follows the cursor through them freezes.
// - It follows `dragenter` + `dragover` on window instead. Both are needed: while the element
//   under the cursor changes, the browser fires `dragenter` rather than `dragover`.
// - An unmounted element's `dragend` never reaches window either (Esc / dropping outside a list
//   would leave the ghost on screen), so we also listen for it on the element itself.
// - Size and position use the page's real scale (see measureScale). If the page uses CSS `zoom`,
//   getBoundingClientRect() values are already zoomed and would be zoomed again as CSS lengths.
// - It sits on whole device pixels and uses no CSS `filter`, which keeps the text sharp.

let activePreview = null

export function createBoardDragPreview(sourceElement, initialInput) {
  // Never leave a ghost behind if a previous drag ended without any event reaching us.
  activePreview?.destroy()
  document
    .querySelectorAll(".board-drag-preview-container")
    .forEach((node) => node.remove())

  const sourceRect = sourceElement.getBoundingClientRect()
  const devicePixelRatio = window.devicePixelRatio || 1

  const container = document.createElement("div")
  container.className = "board-details board-drag-preview-container"
  container.setAttribute("aria-hidden", "true")
  container.inert = true
  container.style.direction = getComputedStyle(sourceElement).direction
  document.body.appendChild(container)

  const scale = measureScale(container)

  const clone = sourceElement.cloneNode(true)
  clone.classList.remove("task-dragging", "group-dragging")
  clone.classList.add("board-drag-preview")
  Object.assign(clone.style, {
    boxSizing: "border-box",
    width: `${sourceRect.width / scale}px`,
    height: `${sourceRect.height / scale}px`,
    margin: "0",
    transform: "", // let the stylesheet apply the tilt
    transition: "none",
  })
  container.appendChild(clone)

  // Where inside the card the cursor grabbed it.
  const grabX = initialInput.clientX - sourceRect.left
  const grabY = initialInput.clientY - sourceRect.top

  // Snap to whole device pixels, then convert back to the page's CSS pixels.
  const snap = (value) =>
    Math.round(value * devicePixelRatio) / devicePixelRatio / scale

  function move({ clientX, clientY }) {
    container.style.transform = `translate3d(${snap(clientX - grabX)}px, ${snap(clientY - grabY)}px, 0)`
  }

  function destroy() {
    window.removeEventListener("dragenter", move, true)
    window.removeEventListener("dragover", move, true)
    window.removeEventListener("drop", destroy, true)
    window.removeEventListener("dragend", destroy, true)
    sourceElement.removeEventListener("dragend", destroy)
    container.remove()
    if (activePreview === preview) activePreview = null
  }

  window.addEventListener("dragenter", move, true)
  window.addEventListener("dragover", move, true)
  window.addEventListener("drop", destroy, true)
  window.addEventListener("dragend", destroy, true)
  sourceElement.addEventListener("dragend", destroy)

  move(initialInput)

  const preview = { move, destroy }
  activePreview = preview
  return preview
}

// How many on-screen pixels one CSS pixel inside `host` occupies:
// 1 normally, 1.2 if the page is rendered with `zoom: 1.2`.
function measureScale(host) {
  const probe = document.createElement("div")
  probe.style.cssText =
    "position:absolute;top:0;left:0;width:100px;height:1px;visibility:hidden;pointer-events:none"
  host.appendChild(probe)
  const scale = probe.getBoundingClientRect().width / 100
  probe.remove()

  return Number.isFinite(scale) && scale > 0 ? scale : 1
}
