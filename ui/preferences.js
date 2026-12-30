import { account } from '../database/account.js'
import { personal, savePersonal } from '../database/personal.js'
import { entity, registry, trialSnapshot, today } from '../database/registry.js'
import { active, siteAt, staff, clean } from '../database/people.js'
import { escape as esc, panel, link } from './common.js'
import { input, select } from './fields.js'
import { photoControl } from './person.js'

const media = matchMedia('(prefers-color-scheme: dark)')
export function applyTheme() {
  const theme = account ? personal().theme : 'light'
  const dark = theme === 'dark' || (theme === 'auto' && media.matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name=theme-color]').content = dark ? '#122329' : '#f5f8f7'
}
media.addEventListener('change', applyTheme)

function membership(state, unit, person, day) {
  const sites = unit.periods.filter(p => active(p, day)).map(period => {
    const site = state.sites.find(s => s.id === period.site)
    return esc(site.name) + ' · ' + (person ? esc(siteAt(person, site.id, day)) : 'Da verificare')
  })
  return `<p><strong>${esc(unit.name)}</strong>
    <small>${sites.join(' / ') || 'Nessun presidio attivo'}</small></p>`
}

function workplaces(data) {
  if (!registry) return '<p>Archivio reparti non disponibile.</p>'
  const ids = new Set(['asstgp', ...registry.units.map(u => u.entity)])
  return [...ids].map(id => {
    const rows = registry.units.filter(u => u.entity === id).map(u =>
      membership(registry, u, staff(u).find(p => p.mine), today()))
    return panel(esc(entity(id).name),
      `<label>Matricola<input maxlength="40" data-entity="${esc(id)}"
        value="${esc(data.serials[id] || '')}"></label>
      ${id === 'asstgp' ? '<div id="sampleSites">Lettura presidi…</div>' : ''}
      ${rows.join('')}`)
  }).join('')
}

export function preferences() {
  const p = personal()
  return link('reparti', 'I miei reparti', 'arrow-left') + `
    <h1>Profilo</h1><small>Demo locale · Usa solo dati e foto di prova.</small>
    <form id="personal">
      <section><h2>Dati personali</h2>
        <div class="line">
          <img class="portrait" id="avatar" alt="Foto profilo"
            ${p.photo ? 'src="' + p.photo + '"' : 'hidden'}>
          <label>Foto · JPG o PNG fino a 5 MB
            <input id="photo" type="file" accept="image/jpeg,image/png"></label>
          <button type="button" class="light" id="clearPhoto">Rimuovi foto</button>
        </div>
        <small id="photoStatus" role="status"></small>
        <div class="pair">
          ${input('Nome', 'first', p.first, 'required maxlength="80"')}
          ${input('Cognome', 'last', p.last, 'required maxlength="80"')}
          ${input('Telefono', 'phone', p.phone, 'type="tel" maxlength="40"')}
          ${input('Email', 'email', p.email, 'type="email" maxlength="160"')}
        </div>
      </section>
      <h2>Reparti e presidi</h2>
      <small>Il responsabile gestisce le sedi abilitate in Personale.</small>
      ${workplaces(p)}
      <section><h2>Preferenze</h2>
        ${select('Tema', 'theme', [['auto','Automatico'],['light','Chiaro'],['dark','Scuro']], p.theme)}
        <label class="tick"><input id="compact" type="checkbox"> Vista compatta dei reparti</label>
      </section>
      <p>Per trasferire i dati apri la scheda in Personale e scegli Importa profilo.</p>
      <div class="line"><a href="./">Cambia account</a><button id="submit">Salva profilo</button></div>
      <p id="saved" role="status"></p>
    </form>`
}

export function bindPreferences(form) {
  const photo = photoControl(form)
  const target = form.querySelector('#sampleSites')
  if (target) trialSnapshot().then(state => {
    const u = state.units[0]
    target.innerHTML = membership(state, u, staff(u).find(p => p.id === account), '2027-01-08')
  }).catch(() => { target.textContent = 'Presidi demo non disponibili.' })
  const note = form.querySelector('#saved')
  form.oninput = () => { note.textContent = '' }
  form.onsubmit = event => {
    event.preventDefault()
    const data = personal()
    for (const field of ['first', 'last', 'email', 'phone', 'theme']) {
      data[field] = clean(form.elements[field].value)
    }
    data.email = data.email.toLowerCase()
    data.photo = photo()
    for (const input of form.querySelectorAll('[data-entity]')) {
      data.serials[input.dataset.entity] = input.value.trim()
    }
    try {
      savePersonal(data)
      applyTheme()
      document.querySelector('header .account').lastChild.textContent = data.first + ' ' + data.last
      note.textContent = 'Salvato su questo dispositivo.'
    } catch (error) { note.textContent = error.message }
  }
}
