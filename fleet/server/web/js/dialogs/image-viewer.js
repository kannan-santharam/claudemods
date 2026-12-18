// The image viewer: a picture from a chat, opened large over the page. The
// arrows step through the pictures of the conversation on show, in the order
// they appear there. While it is open the keyboard is its own, so Escape closes
// the picture and never reaches the chat beneath, where it would stop a session.

import { $ } from '../core/dom.js'

let sources = []
let shownIndex = 0
let openedFrom = null

function show(index) {
  shownIndex = (index + sources.length) % sources.length
  const source = sources[shownIndex]
  $('#image-viewer-image').src = source
  $('#image-viewer-open').href = source
  const label = sources.length > 1 ? `Image ${shownIndex + 1} of ${sources.length}` : 'Image'
  $('#image-viewer-count').textContent = label
  $('#image-viewer-image').alt = label
  $('#image-viewer-previous').hidden = $('#image-viewer-next').hidden = sources.length < 2
}
function openViewer(thumb) {
  // Every picture the pane shows now; the chat may redraw while this is open, so they are kept by address.
  sources = [...document.querySelectorAll('[data-view-image]')].map(button => button.dataset.viewImage)
  openedFrom = thumb.dataset.viewImage
  $('#image-viewer').hidden = false
  show(Math.max(0, sources.indexOf(openedFrom)))
  $('#image-viewer-close').focus()
}
function closeViewer() {
  $('#image-viewer').hidden = true
  $('#image-viewer-image').removeAttribute('src')
  // The thumbnail it came from may have been drawn again since: find it by address.
  const thumb = [...document.querySelectorAll('[data-view-image]')].find(button => button.dataset.viewImage === openedFrom)
  thumb?.focus({ preventScroll: true })
}

export function initImageViewer() {
  document.addEventListener('click', event => {
    const thumb = event.target.closest?.('[data-view-image]')
    if (thumb) openViewer(thumb)
  })
  $('#image-viewer').addEventListener('click', event => { if (event.target.id === 'image-viewer') closeViewer() })
  $('#image-viewer-close').addEventListener('click', closeViewer)
  $('#image-viewer-previous').addEventListener('click', () => show(shownIndex - 1))
  $('#image-viewer-next').addEventListener('click', () => show(shownIndex + 1))
  // Heard first, on the way down: nothing under the viewer acts on a key meant for it.
  document.addEventListener('keydown', event => {
    if ($('#image-viewer').hidden || event.key === 'Tab') return
    event.stopPropagation()
    if (event.key === 'Escape') { event.preventDefault(); closeViewer() }
    else if (event.key === 'ArrowLeft' && sources.length > 1) show(shownIndex - 1)
    else if (event.key === 'ArrowRight' && sources.length > 1) show(shownIndex + 1)
  }, true)
}
