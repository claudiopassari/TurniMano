import {
  staff, profile, fullName, effective, places, hoursAt, siteAt, sameName
} from '../database/people.js'
import { openSites } from '../database/schedule.js'
import { locked, saveMatrix, titlesFor } from '../database/matrix.js'
import { escape as esc, link } from './common.js'
import { onSave } from './fields.js'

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
    <div class="gridTools">
      <label>Ordina per
        <select id="sort"><option value="last">Cognome</option>
          <option value="first">Nome</option>
          <option value="profile">Qualifica</option></select>
      </label>
      ${link(unit.id + '/guida/1', 'Qualifiche', 'users')}
      ${link(unit.id + '/personale/regole', 'Orario comune', 'clock')}
    </div>
    <p id="matrixHint">Seleziona più righe per modificarle insieme.
      Sedi · Sì → No → Preferenziale.</p>
    <div class="gridScroll" tabindex="0" role="region" aria-label="Griglia">
      <table aria-label="Qualifiche, ore e sedi" aria-describedby="matrixHint">
        <thead><tr><th scope="col">
          <label><input id="all" type="checkbox"> Tutti</label>
        </th>${headers.join('')}</tr></thead>
        <tbody></tbody>
      </table>
    </div>
    <div class="gridSave">
      <small id="selection" role="status"></small>
      <span id="error" role="alert" tabindex="-1"></span>
      <div class="line">
        ${link(unit.id + '/personale', 'Annulla')}
        <button id="submit" disabled>Salva modifiche</button>
      </div>
    </div>
  </form>`
}

function renderRow(unit, person, titles, sites) {
  const name = esc(fullName(person))
  const id = person.id
  const twin = staff(unit).some(p => p.id !== id && sameName(p, person))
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
      <a href="#${unit.id}/personale/${id}">${name}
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

export function bindMatrix(form, unit) {
  const body = form.querySelector('tbody')
  const { titles, sites } = columns(unit)
  const persons = new Map(staff(unit).map(p => [p.id, p]))
  const patches = new Map()
  const all = form.querySelector('#all')
  const sort = form.querySelector('#sort')
  const save = form.querySelector('#submit')
  const info = form.querySelector('#selection')
  const person = row => persons.get(Number(row.dataset.person))
  const picked = () => rows.filter(r => r.querySelector('.pick').checked)
  const targets = row => row.querySelector('.pick').checked ? picked() : [row]

  body.innerHTML = staff(unit).map(p => renderRow(unit, p, titles, sites)).join('')
  const rows = Array.from(body.rows)

  function order() {
    const get = row => {
      const p = person(row)
      if (sort.value !== 'profile') return p[sort.value]
      const id = patches.get(p.id)?.profile ?? p.profile
      return titles.find(t => t.id === id)?.name || profile(unit, id)?.name || ''
    }
    rows.sort((a, b) => get(a).localeCompare(get(b), 'it') ||
      fullName(person(a)).localeCompare(fullName(person(b)), 'it'))
    body.append(...rows)
  }
  function count() {
    const n = picked().length
    all.checked = n === rows.length
    all.indeterminate = n > 0 && n < rows.length
    const protectedCount = picked().filter(r => locked(person(r))).length
    const note = protectedCount ? ' · Ore e sedi protette per ' + protectedCount : ''
    info.textContent = n + ' selezionati · Schede modificate ' + patches.size + note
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

  sort.onchange = order
  all.onchange = () => {
    for (const r of rows) r.querySelector('.pick').checked = all.checked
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
  order()
  count()
  // Evita di perdere una modifica aprendo per errore una scheda.
  form.closest('.shell').onclick = event => {
    const link = event.target.closest('a')
    if (!link || link.closest('.gridSave') || !patches.size) return
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    if (!confirm('Uscire senza salvare le modifiche alla griglia?')) {
      event.preventDefault()
    }
  }
  onSave(form, unit, () => saveMatrix(unit, patches))
}
