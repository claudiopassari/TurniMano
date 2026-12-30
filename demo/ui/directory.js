import { unit } from '../database/registry.js'
import { link } from './common.js'
import { entry, bindEntry } from './quick-entry.js'
import { matrix, bindMatrix } from './matrix.js'

// Il filtro e l'ordine appartengono al singolo reparto.
const views = new Map()

export function directory(item) {
  const path = item.id + '/personale/'
  return `<div id="directory">
    <div class="rosterTools">
      <input type="search" id="find" aria-label="Cerca nel reparto"
        placeholder="Cerca">
      <select id="sort" aria-label="Ordina per">
        <option value="last">Cognome</option>
        <option value="first">Nome</option>
        <option value="profile">Qualifica</option>
      </select>
      <button id="direction" class="light" aria-label="Ordine decrescente">↑</button>
      <div class="rosterLinks">
        ${link(path + 'importa', 'Excel', 'clipboard-list')}
        ${link(path + 'regole', 'Orari', 'clock')}
        ${link(item.id + '/guida/1', 'Qualifiche', 'users')}
        ${link(path + 'nuovo', 'Scheda completa', 'user-round')}
      </div>
    </div>
    ${entry()}
    <div class="counter">
      <small id="matches" role="status"></small>
      <small id="notice" role="status"></small>
    </div>
    <div id="tableArea">${matrix(item)}</div>
  </div>`
}

export function bindDirectory(root, id) {
  const state = views.get(id) || { query: '', sort: 'last', direction: 1 }
  views.set(id, state)
  const area = root.querySelector('#tableArea')
  const notice = root.querySelector('#notice')
  const find = root.querySelector('#find')
  const sort = root.querySelector('#sort')
  const direction = root.querySelector('#direction')
  const patches = new Map()
  find.value = state.query
  sort.value = state.sort
  let table

  function updateOrder() {
    direction.textContent = state.direction > 0 ? '↑' : '↓'
    const next = state.direction > 0 ? 'decrescente' : 'crescente'
    direction.setAttribute('aria-label', 'Ordine ' + next)
    table.order()
  }
  function refresh(message, reset = false) {
    if (reset) patches.clear()
    else state.query = find.value = ''
    const scroller = root.querySelector('.gridScroll')
    const left = scroller.scrollLeft
    const top = scroller.scrollTop
    area.innerHTML = matrix(unit(id))
    mount()
    const next = root.querySelector('.gridScroll')
    next.scrollLeft = left
    next.scrollTop = top
    notice.textContent = message
  }
  function mount() {
    table = bindMatrix(root, unit(id), patches, state, refresh)
    updateOrder()
    table.filter()
  }
  find.oninput = () => {
    notice.textContent = ''
    state.query = find.value
    table.filter()
  }
  sort.onchange = () => {
    state.sort = sort.value
    state.direction = 1
    updateOrder()
  }
  direction.onclick = () => {
    state.direction *= -1
    updateOrder()
  }
  bindEntry(root, id, refresh)
  mount()
  // Non perdere variazioni pendenti aprendo una scheda.
  root.onLeave = event => {
    const link = event.target.closest('a')
    if (!root.isConnected || !link || link.classList.contains('skip')) return
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    if (patches.size && !confirm('Uscire senza salvare le modifiche alla griglia?')) {
      event.preventDefault()
      return
    }
    if (link.matches('.member')) {
      const box = root.querySelector('.gridScroll')
      state.position = [box.scrollTop, box.scrollLeft, link.hash, window.scrollY]
    }
  }
  if (state.position) {
    const [top, left, href, y] = state.position
    delete state.position
    const box = root.querySelector('.gridScroll')
    box.scrollTop = top
    box.scrollLeft = left
    window.scrollTo(0, y)
    const row = Array.from(box.querySelectorAll('a')).find(a => a.hash === href)
    row?.focus({ preventScroll: true })
  }
}
