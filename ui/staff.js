import {
  active, effective, staff, fullName, profile, hoursAt, siteAt, statusAt
} from '../database/people.js'
import { key, today } from '../database/registry.js'
import { escape as esc, link, icon } from './common.js'
import { personForm, bindPerson } from './person.js'
import { settings, bindSettings, sitesFor } from './conditions.js'
import { importForm, bindImport } from './import.js'

function item(unit, p) {
  const role = profile(unit, p.profile)
  const name = role ? role.name + (role.active ? '' : ' · inattiva')
    : 'Qualifica da completare'
  const hours = hoursAt(unit, p)
  const current = unit.periods.filter(r => active(r)).map(r => r.site)
  const sites = sitesFor(unit).filter(s =>
    current.includes(s.id) && siteAt(p, s.id) !== 'Esclusa')
  const locations = sites.map(s =>
    s.name + (siteAt(p, s.id) === 'Preferenziale' ? ' (preferita)' : ''))
  const status = p.start > today() ? 'Dal ' + p.start
    : p.end && p.end < today() ? 'Terminato il ' + p.end
    : locations.join(' · ') || 'Nessuna sede disponibile'
  const initials = (p.first[0] + p.last[0]).toUpperCase()
  const photo = p.photo ? `<img alt="" class="portrait" src="${p.photo}">`
    : `<i class="initials">${esc(initials)}</i>`
  const roleHours = name + (hours ? ' · ' + hours + ' ore/settimana' : '')
  const notes = (unit.tasks || []).map(t =>
    t.name + ' · ' + statusAt(unit, p, t))
  const valid = p.rules.filter(r => active(r) && r.type !== 'Attività')
  for (const r of valid) {
    notes.push([r.type, r.name, r.value].filter(Boolean).join(' · '))
  }
  return `<a href="#${unit.id}/personale/${p.id}" class="row member">
    ${photo}<span><strong>${esc(fullName(p))} · ${esc(p.code)}</strong>
      ${p.mine ? ' · Io' : ''}
      <small>${esc(roleHours)}</small><small>${esc(status)}</small>
      ${notes.length ? `<small class="note">${esc(notes.join(' / '))}</small>` : ''}
    </span>${icon('chevron-right')}</a>`
}

function directory(unit) {
  const route = unit.id + '/personale/'
  const hours = effective(unit.hours)
  const label = hours?.hours ? hours.hours + ' ore settimanali comuni'
    : 'Orario comune da definire'
  const tasks = unit.tasks?.length || 0
  const profiles = unit.profiles?.filter(p => p.active).length || 0
  return `<div id="directory">
    <p>Archivio locale · Inserisci solo dati di prova.</p>
    <div class="tools">
      ${link(route + 'nuovo', 'Aggiungi persona', 'plus', 'primary')}
      ${link(route + 'importa', 'Importa Excel', 'clipboard-list', 'light')}
    </div>
    <section class="setup">
      ${link(unit.id + '/guida/1', 'Qualifiche (' + profiles + ')', 'users')}
      ${link(route + 'regole', 'Orari e abilitazioni', 'settings')}
      <small>${esc(label)} · ${tasks} attività ${tasks === 1 ? "configurata" : "configurate"}</small>
    </section>
    <section>
      <h2>Organico</h2>
      <label>Cerca nel reparto
        <input id="find" type="search" placeholder="Nome, sigla o qualifica">
      </label>
      <small role="status" id="matches"></small>
      <div id="roster"></div>
    </section>
    ${link(unit.id + '/oggi', 'Torna alla dashboard', 'arrow-left')}
  </div>`
}

function bindDirectory(root, unit) {
  const list = [...staff(unit)].sort((a, b) =>
    fullName(a).localeCompare(fullName(b), 'it'))
  const find = root.querySelector('#find')
  find.oninput = () => {
    const matches = list.filter(p => {
      const role = profile(unit, p.profile)?.name || ''
      const text = key([fullName(p), p.first, p.last, p.code, role].join(' '))
      return text.includes(key(find.value))
    })
    root.querySelector('#matches').textContent = list.length
      ? `${matches.length} di ${list.length} schede`
      : 'Aggiungi la prima persona oppure importa un elenco da Excel.'
    root.querySelector('#roster').innerHTML = matches.map(p => item(unit, p)).join('')
  }
  find.oninput()
}

export function personnel(unit, path) {
  const back = link(unit.id + '/personale', 'Personale', 'arrow-left')
  const page = (title, body) => `<main class="portal editor">
    ${back}<h1>${title}</h1>${body}</main>`
  if (path === 'regole') return page('Orari e abilitazioni', settings(unit))
  if (path === 'importa') return page('Importa Excel', importForm(unit))
  if (path === 'nuovo') return page('Aggiungi persona', personForm(unit))
  const p = staff(unit).find(p => p.id === Number(path))
  if (p) return page(esc(fullName(p)), personForm(unit, p))
  if (path) return page('Scheda non disponibile', back)
  return directory(unit)
}

export function bindStaff(main, unit, path) {
  const form = main.querySelector('form')
  if (main.querySelector('#directory')) bindDirectory(main, unit)
  if (form?.id === 'settings') bindSettings(form, unit)
  if (form?.id === 'excel') bindImport(form, unit)
  if (form?.id === 'person') {
    bindPerson(form, unit, staff(unit).find(p => p.id === Number(path)))
  }
}
