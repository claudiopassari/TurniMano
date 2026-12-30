import {
  staff, profile, fullName, effective, places, hoursAt, siteAt
} from '../database/people.js'
import { openSites } from '../database/schedule.js'
import { locked, saveMatrix, titlesFor } from '../database/matrix.js'
import { escape as esc, icon } from './common.js'
import { key } from '../database/registry.js'

const cycle = [places[0], places[2], places[1]]
const siteLabels = ['Sì', 'No', 'Pref.']

function columns(unit) {
  return {
    titles: titlesFor(unit),
    sites: openSites(unit)
  }
}

export function matrix(unit) {
  const { titles, sites } = columns(unit)
  const common = effective(unit.hours)?.hours
  const headers = [...titles, ...sites].map(r =>
    `<th scope="col">${esc(r.name)}</th>`)
  const hours = `<th scope="col">Ore / sett.
    <small>${common ? 'Reparto ' + esc(common) : 'Comune se vuoto'}</small></th>`
  headers.splice(titles.length, 0, hours)
  return `<form id="matrix">
    <div class="gridScroll" tabindex="0" role="region" aria-label="Griglia">
      <table aria-label="Qualifiche, ore e sedi" aria-describedby="matrixHint">
        <thead><tr><th scope="col">
          <label><input id="all" type="checkbox"> Tutti</label>
        </th>${headers.join('')}</tr></thead>
        <tbody id="roster"></tbody>
      </table>
    </div>
    <small id="matrixHint">Seleziona più righe per modificarle insieme.
      Sedi · Sì → No → Preferenziale.</small>
    <div class="gridSave" hidden>
      <small id="selection" role="status"></small>
      <span id="error" role="alert" tabindex="-1"></span>
      <div class="line">
        <button type="button" class="light" id="discard">Annulla</button>
        <button id="submit" disabled>Salva modifiche</button>
      </div>
    </div>
  </form>`
}

function renderRow(unit, person, titles, sites, twin) {
  const name = esc(fullName(person))
  const id = person.id
  const title = profile(unit, person.profile)
  const disabled = locked(person) ? 'disabled' : ''
  const note = disabled ? 'Periodo temporaneo' : ''
  const inactive = title && !title.active ? esc(title.name) + ' · inattiva' : ''
  const details = [twin ? esc(person.code) : '', note, inactive]
    .filter(Boolean).join(' · ')
  const roles = titles.map(r => `<td>
    <input type="checkbox" data-title="${r.id}"
      aria-label="${name} · ${esc(r.name)}"
      ${person.profile === r.id ? 'checked' : ''}>
  </td>`)
  const locations = sites.map(site => {
    const state = cycle.indexOf(siteAt(person, site.id))
    return `<td><button type="button" data-site="${site.id}"
      data-state="${state}" ${disabled}
      aria-label="${name} · ${esc(site.name)} · ${siteLabels[state]}">
      ${siteLabels[state]}</button></td>`
  })
  const common = effective(unit.hours)?.hours || '–'
  const personal = effective(person.terms)?.hours || ''
  return `<tr data-person="${id}">
    <th scope="row"><div>
      <input type="checkbox" class="pick" aria-label="Seleziona ${name}">
      <a class="member" href="#${unit.id}/personale/${id}">
        ${icon('user-round')}<span>${name}</span>
        ${details ? '<small>' + details + '</small>' : ''}
      </a>
    </div></th>
    ${roles.join('')}
    <td><input data-hours type="number" step="0.01" min="0.01" max="168"
      aria-label="Ore settimanali · ${name}" placeholder="${esc(common)}"
      value="${esc(disabled ? hoursAt(unit, person) : personal)}" ${disabled}></td>
    ${locations.join('')}
  </tr>`
}

export function bindMatrix(root, unit, patches, state, refresh) {
  const form = root.querySelector('#matrix')
  const bar = form.querySelector('.gridSave')
  const matches = root.querySelector('#matches')
  const body = form.querySelector('tbody')
  const { titles, sites } = columns(unit)
  const persons = new Map(staff(unit).map(p => [p.id, p]))
  const all = form.querySelector('#all')
  const save = form.querySelector('#submit')
  const info = form.querySelector('#selection')
  const person = row => persons.get(Number(row.dataset.person))
  const visible = () => rows.filter(r => !r.hidden)
  const picked = () => visible().filter(r => r.querySelector('.pick').checked)
  const targets = row => row.querySelector('.pick').checked ? picked() : [row]

  // Un solo passaggio per riconoscere gli omonimi anche dopo un'importazione.
  const occurrences = new Map()
  const nameKey = p => key(p.last) + '/' + key(p.first)
  for (const p of persons.values()) {
    const k = nameKey(p)
    occurrences.set(k, (occurrences.get(k) || 0) + 1)
  }

  // L'inserimento rapido aggiorna i nomi senza confermare le celle in bozza.
  body.innerHTML = staff(unit).map(p => {
    const twin = occurrences.get(nameKey(p)) > 1
    const patch = patches.get(p.id)
    if (!patch) return renderRow(unit, p, titles, sites, twin)
    const row = { ...p, profile: patch.profile ?? p.profile }
    const current = effective(p.terms)
    if (patch.hours !== undefined || patch.sites) {
      row.terms = [{
        start: '', ...current, hours: patch.hours ?? current?.hours,
        sites: { ...current?.sites, ...patch.sites }
      }]
    }
    return renderRow(unit, row, titles, sites, twin)
  }).join('')
  const rows = Array.from(body.rows)

  for (const row of rows) {
    row.classList.toggle('changed', patches.has(person(row).id))
  }

  function filter() {
    const words = state.query.split(/\s+/).map(key)
    for (const row of rows) {
      const p = person(row)
      const title = profile(unit, p.profile)?.name || ''
      const text = key([fullName(p), p.code, title].join(' '))
      row.hidden = !words.every(w => text.includes(w))
      if (row.hidden) row.querySelector('.pick').checked = false
    }
    const total = rows.length === 1 ? '1 persona' : rows.length + ' persone'
    matches.textContent = state.query ? visible().length + ' di ' + total : total
    form.querySelector('.gridScroll').hidden = !visible().length
    form.querySelector('#matrixHint').hidden = !visible().length
    count()
  }

  function order() {
    const get = row => {
      const p = person(row)
      if (state.sort !== 'profile') return p[state.sort]
      const id = patches.get(p.id)?.profile ?? p.profile
      return titles.find(t => t.id === id)?.name || profile(unit, id)?.name || ''
    }
    const compare = (a, b) => get(a).localeCompare(get(b), 'it')
      || fullName(person(a)).localeCompare(fullName(person(b)), 'it')
      || person(a).id - person(b).id
    rows.sort((a, b) => state.direction * compare(a, b))
    body.append(...rows)
  }
  function count() {
    const n = picked().length
    const total = visible().length
    all.checked = n > 0 && n === total
    bar.hidden = !n && !patches.size
    all.indeterminate = n > 0 && n < total
    const protectedCount = picked().filter(r => locked(person(r))).length
    const note = protectedCount ? ' · Ore e sedi protette per ' + protectedCount : ''
    const hidden = rows.filter(r => r.hidden && patches.has(person(r).id)).length
    const extra = hidden ? ' · Fuori filtro ' + hidden : ''
    info.textContent = n + ' selezionati · Modifiche ' + patches.size + extra + note
    save.disabled = patches.size === 0
  }
  function read(row) {
    const p = person(row)
    const patch = {}
    const role = row.querySelector('[data-title]:checked')
    const original = profile(unit, p.profile)
    const id = role ? Number(role.dataset.title) : 0
    if (id !== p.profile && (id || original?.active)) patch.profile = id
    if (!locked(p)) {
      const hours = row.querySelector('[data-hours]').value
      if (hours !== (effective(p.terms)?.hours || '')) patch.hours = hours
      for (const cell of row.querySelectorAll('[data-site]')) {
        const site = cell.dataset.site
        const value = cycle[cell.dataset.state]
        if (siteAt(p, site) !== value) {
          patch.sites ??= {}
          patch.sites[site] = value
        }
      }
    }
    if (Object.keys(patch).length) patches.set(p.id, patch)
    else patches.delete(p.id)
    row.classList.toggle('changed', patches.has(p.id))
  }

  all.onchange = () => {
    for (const r of visible()) r.querySelector('.pick').checked = all.checked
    count()
  }
  body.oninput = ({ target }) => {
    if (target.matches('.pick')) return count()
    const source = target.closest('tr')
    const checked = target.checked
    for (const row of targets(source)) {
      if (target.hasAttribute('data-title')) {
        for (const cell of row.querySelectorAll('[data-title]')) {
          cell.checked = checked && cell.dataset.title === target.dataset.title
        }
      } else if (target.hasAttribute('data-hours') && !locked(person(row))) {
        if (target.validity.badInput) return
        if (row !== source) row.querySelector('[data-hours]').value = target.value
      }
      read(row)
    }
    count()
  }
  body.onclick = ({ target }) => {
    const cell = target.closest('[data-site]')
    if (!cell) return
    const site = cell.dataset.site
    const next = (Number(cell.dataset.state) + 1) % cycle.length
    for (const row of targets(cell.closest('tr'))) {
      const btn = row.querySelector(`[data-site="${site}"]`)
      if (btn.disabled) continue
      btn.dataset.state = next
      btn.textContent = siteLabels[next]
      const name = sites.find(s => s.id === Number(site)).name
      btn.setAttribute('aria-label',
        [fullName(person(row)), name, siteLabels[next]].join(' · '))
      read(row)
    }
    count()
  }
  form.querySelector('#discard').onclick = () => refresh('Modifiche annullate', true)
  form.addEventListener('invalid', event => {
    if (!event.target.closest('tr')?.hidden) return
    const find = root.querySelector('#find')
    find.value = ''
    find.oninput()
  }, true)
  form.onsubmit = async event => {
    event.preventDefault()
    if (save.disabled) return
    save.disabled = true
    root.inert = true
    try {
      await saveMatrix(unit, patches)
      if (form.isConnected) refresh('Modifiche salvate', true)
    } catch (issue) {
      form.querySelector('#error').textContent = issue.message
      save.disabled = false
    } finally {
      root.inert = false
    }
  }
  return { order, filter }
}
