import { unit, key } from '../database/registry.js'
import { staff, profile, fullName } from '../database/people.js'
import { escape as esc, link, icon } from './common.js'
import { entry, bindEntry } from './quick-entry.js'

// Solo in memoria, separatamente per ogni reparto aperto.
const views = new Map()
const label = { last: 'Cognome', first: 'Nome' }

export function directory(item) {
  const path = item.id + '/personale/'
  return `<div id="directory">
    <div class="rosterTools">
      <input type="search" id="find" aria-label="Cerca nel reparto"
        placeholder="Cerca nel reparto">
      ${link(path + 'importa', 'Excel', 'clipboard-list')}
      ${link(path + 'regole', 'Orari', 'clock')}
      ${link(path + 'nuovo', 'Scheda completa', 'user-round')}
    </div>
    <section class="sheet" aria-label="Elenco del personale">
      <div class="columns headings">
        <button data-sort="last">Cognome</button>
        <button data-sort="first">Nome</button>
      </div>
      ${entry()}
      <div class="counter">
        <small id="matches" role="status"></small>
        <small id="notice" role="status"></small>
      </div>
      <div id="roster"></div>
    </section>
  </div>`
}

function member(id, person, repeated) {
  const code = repeated ? `<small>${esc(person.code)}</small>` : ''
  return `<a href="#${id}/personale/${person.id}" class="columns member">
    <strong>${esc(person.last)}</strong>
    <span>${esc(person.first)}${code}</span>
    ${icon('chevron-right')}</a>`
}

export function bindDirectory(root, id) {
  const state = views.get(id) || { query: '', sort: 'last', direction: 1 }
  views.set(id, state)
  const find = root.querySelector('#find')
  const roster = root.querySelector('#roster')
  const buttons = root.querySelectorAll('[data-sort]')
  const notice = root.querySelector('#notice')
  find.value = state.query

  function draw() {
    // Dopo ogni salvataggio rileggi il reparto aggiornato.
    const item = unit(id)
    const people = staff(item)
    const words = state.query.split(/\s+/).map(key)
    const counts = new Map()
    const rows = people.filter(p => {
      const name = key(fullName(p))
      counts.set(name, (counts.get(name) || 0) + 1)
      const title = profile(item, p.profile)?.name || ''
      const text = key([name, p.code, title].join(' '))
      return words.every(w => text.includes(w))
    })
    rows.sort((a, b) => state.direction * (
      a[state.sort].localeCompare(b[state.sort], 'it') ||
      fullName(a).localeCompare(fullName(b), 'it') || a.id - b.id))
    for (const button of buttons) {
      const k = button.dataset.sort
      const arrow = state.direction > 0 ? ' ↑' : ' ↓'
      button.textContent = label[k] + (state.sort === k ? arrow : '')
    }
    const count = people.length === 1 ? '1 persona' : people.length + ' persone'
    root.querySelector('#matches').textContent = state.query
      ? rows.length + ' di ' + people.length : count
    roster.innerHTML = rows.map(p =>
      member(id, p, counts.get(key(fullName(p))) > 1)).join('')
    if (!rows.length && state.query) {
      roster.innerHTML = '<button class="light">Mostra tutti</button>'
      roster.querySelector('button').onclick = () => {
        find.value = ''
        find.oninput()
      }
    }
  }
  find.oninput = () => {
    state.query = find.value
    notice.textContent = ''
    draw()
  }
  for (const button of buttons) button.onclick = () => {
    const k = button.dataset.sort
    state.direction = state.sort === k ? -state.direction : 1
    state.sort = k
    draw()
  }
  roster.onclick = event => {
    const row = event.target.closest('.member')
    if (!row) return
    state.returnTo = { top: window.scrollY, href: row.hash }
  }
  bindEntry(root, id, message => {
    state.query = find.value = ''
    notice.textContent = message
    draw()
  })
  draw()
  if (state.returnTo) {
    const { top, href } = state.returnTo
    delete state.returnTo
    const row = Array.from(roster.querySelectorAll('a')).find(a => a.hash === href)
    if (row) {
      window.scrollTo(0, top)
      row.focus({ preventScroll: true })
      const rect = row.getBoundingClientRect()
      if (rect.top < 0 || rect.bottom > innerHeight - 80) {
        row.scrollIntoView({ block: 'center' })
      }
    }
  }
}
