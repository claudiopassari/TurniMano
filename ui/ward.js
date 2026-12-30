import { published as finalPhase, received } from '../database/phases.js'
import { alerts, deadline } from './coordination.js'
import { siteFilter, week } from './agenda.js'
import { colleagues } from './colleagues.js'
import { months, snapshot, monthState } from './months.js'
import { doctor } from './role.js'
import { doctorPicker } from './doctor-picker.js'
import { calendarTabs, monthGrid, marker } from './month.js'
import { wishPage } from './wishes.js'
import { requestsPage } from './requests.js'
import { activitiesPage } from './activities.js'
import { daily, visibleSlots, dateKey } from './planning.js'
import { personnel } from "./staff.js"
import { unit, trial } from '../database/registry.js'
import { overview, guide } from './guide.js'
import { sections, requests, shifts, people, activities } from '../database/demo.js'
import { link, row, panel, format, icon } from './common.js'

const mobile = {
  oggi: ['Oggi', 'house'],
  calendario: sections.calendario,
  richieste: ['Richieste', 'clipboard-list'],
  altro: ['Altro', 'menu']
}

export function navigation(page, id, compact = false) {
  if (unit(id)) {
    if (doctor && unit(id).phases) {
      return [['calendario','Calendario','calendar-days'],['colleghi','Colleghi','users']]
        .map(([key,title,symbol]) => {
          const selected = (page === 'colleghi' ? page : 'calendario') === key
          return `<a href="#${id}/${key}" ${selected ? 'aria-current="page"' : ''}>
            ${icon(symbol)}${title}</a>`
        }).join('')
    }
    if (doctor) {
      return [['calendario', 'I miei turni', 'calendar-days', '/0/me'],
        ['richieste', 'Le mie richieste', 'clipboard-list', '/mie']]
        .map(([key, title, symbol, suffix]) =>
          `<a href="#${id}/${key}${suffix}" ${page === key ? 'aria-current="page"' : ''}>
            ${icon(symbol)}${title}</a>`).join('')
    }
    const local = {
      calendario: sections.calendario,
      personale: sections.personale,
      attivita: sections.attivita,
      richieste: mobile.richieste,
      impostazioni: ['Impostazioni', 'settings']
    }
    return Object.entries(local).map(([key, [title, symbol]]) => {
      const current = page === key ? 'aria-current="page"' : ''
      return `<a href="#${id}/${key}" ${current}>${icon(symbol)}${title}</a>`
    }).join('')
  }
  let active = page
  if (compact && !Object.hasOwn(mobile, page)) {
    active = requests.includes(page) ? 'richieste' : 'altro'
  }
  const items = Object.entries(compact ? mobile : sections)
  return items.map(([key, [title, symbol]]) => {
    const current = active === key ? 'aria-current="page"' : ''
    return `<a href="#${id}/${key}" ${current}>${icon(symbol)}${title}</a>`
  }).join('')
}

function agenda(items, day) {
  const entries = items.filter(item => item[0] === day)
  if (!entries.length) return '<p>Nessun turno demo per questa data.</p>'
  return entries.map(([, time, task, site, name]) =>
    row(task + ' · ' + site, time + ' · ' + name, 'clock')
  ).join('')
}

function dashboard(id, items) {
  const route = id + '/calendario/'
  const next = items.find(([day, time, , , name]) =>
    name === people[0] && (day > 0 || new Date().getHours() < parseInt(time)))
  if (!next) return panel('Reparto in configurazione',
    'Completa il personale prima di generare i turni.')
  const [day, time, task, site] = next
  const summary = `<section class="next">
    <div class="label">Il tuo prossimo turno · Pubblicato</div>
    <h2>${time}</h2><strong>${task} · ${site}</strong>
    <p>${format(day)}</p>
    ${link(route + day + '/me', 'I miei turni', 'calendar-days')}
  </section>`
  const alerts = panel('Da verificare',
    row('1 scambio in attesa', 'Richiesta di prova', 'arrow-left-right',
      id + '/scambi') +
    row('Nessuna scopertura oggi', 'Dati dimostrativi', 'check'))
  return `<div class="split">${summary}${alerts}</div>`
    + panel('Oggi in reparto', agenda(items, 0)
      + link(route + '0', 'Apri calendario', 'calendar-days'))
}

// Le celle del mese e l'agenda condividono la stessa data locale.
function calendar(id, day, mine, all, footer = '') {
  const item = unit(id)
  const list = mine ? all.filter(x => x[4] === people[0]) : all
  const base = id + '/calendario/'
  const path = n => base + n + (mine ? '/me' : '')
  const cell = (n, number) => {
    const count = item ? visibleSlots(item, n, mine).length
      : list.filter(x => x[0] === n).length
    const selected = n === day ? 'aria-current="date"' : ''
    const mark = item && !mine ? marker(item, n) : null
    const label = format(n) + ', turni: ' + count + (mark?.label || '')
    return `<a href="#${path(n)}" ${selected} aria-label="${label}">
      ${number}${count ? '<em></em>' : ''}${mark?.badge || ''}</a>`
  }
  const published = item?.phases?.[dateKey(day).slice(0, 7)] === finalPhase
  const note = published ? 'Punto · Turni pubblicati nella simulazione' : item ? 'Punto · Fasce in bozza' : 'Punto verde · Turni pubblicati'
  const legend = item && !mine ? `<small>Numero · Desiderata &nbsp;
    <b>!</b> Conflitto &nbsp; <b>?</b> Da verificare &nbsp; ✓ Valutate</small>` : ''
  const grid = monthGrid(day, path, cell, legend + '<small>' + note + '</small>', footer)
  const detail = item ? daily(item, day, mine) : panel(format(day), agenda(list, day)
    + link(path(0), 'Oggi', 'calendar-days'))
  if (item) return (footer ? '' : calendarTabs(id, day, mine ? '/me' : '')) +
    (trial ? doctorPicker(item) : '') +
    `<div class="split dates localMonth">${grid}${detail}</div>`
  return `<div class="tabs">
    ${link(base + day, 'Reparto', '', mine ? '' : 'current')}
    ${link(base + day + '/me', 'I miei turni', '', mine ? 'current' : '')}
    </div><div class="split dates">${grid}${detail}</div>`
}

function preview(page, id, items) {
  const examples = {
    personale: people.map(name => [name, 'Medico chirurgo']),
    attivita: activities.map((name, i) => [name, items[i]?.[1]]),
    assenze: [['Ferie', 'Nessuna richiesta inviata']],
    desiderata: [['Preferenze di turno', 'Nessuna preferenza inserita']],
    scambi: [['Scambio in attesa', 'Domani · Sala operatoria · 08:00']],
    statistiche: [['Turni di esempio', String(items.length)]],
    impostazioni: [['Reparto e sedi', 'Orari e regole'],
      ['Inviti e deleghe', 'Ruoli e permessi'], ['Notifiche', 'Avvisi ed email']]
  }
  if (page === 'archivio') {
    return panel('Bozze e backup locali', `
      <p>Solo note di prova A e B. I reparti locali sono esclusi.</p>
      <a class="primary" href="backup.html">Apri collaudo</a>`)
  }
  if (page === 'avvisi') {
    return items.length ? row('Scambio da verificare', 'Domani · Sala operatoria',
      'bell', id + '/scambi') : '<p>Nessun avviso.</p>'
  }
  if (page === 'altro' || page === 'richieste') {
    const keys = page === 'altro' ? Object.keys(sections).slice(2) : requests
    return '<section>' + keys.map(key =>
      link(id + '/' + key, ...sections[key], 'row')).join('') + '</section>'
  }
  const rows = items.length || page === 'impostazioni' ? examples[page] : []
  if (page === 'personale') {
    return panel('Organico di esempio',
      rows.map(([name, text]) => row(name, text, 'users')).join('') +
      '<p>Per inserire o importare persone, apri un reparto locale.</p>' +
      link('reparti', 'I miei reparti', 'hospital') +
      link('crea', 'Crea reparto', 'plus', 'primary'))
  }
  return panel('Anteprima · Funzioni in progettazione',
    rows.map(([name, text]) => row(name, text, sections[page][1])).join('')
    || 'Nessun dato nel nuovo reparto.')
}

export function ward(page, id, offset, filter) {
  const items = shifts(id)
  const item = unit(id)
  if (item && page === 'oggi') page = 'personale'
  const title = page === 'colleghi' ? 'Colleghi' : sections[page]?.[0] || mobile[page]?.[0] || 'Avvisi'
  let content
  if (item && page === 'personale' && offset && offset !== 'griglia') {
    return personnel(item, offset)
  }
  if (item && page === 'guida') {
    const step = Number(offset)
    return `<div class="portal"><main>${guide(item,
      Number.isInteger(step) && step > 0 && step < 7 ? step : Math.max(2, item.step || 2)
    )}</main></div>`
  }
  if (item && page === 'colleghi') content = colleagues(item)
  else if (item && page === 'impostazioni') content = overview(item)
  else if (item && page === 'richieste') content = requestsPage(item, offset, filter)
  else if (item && page === 'attivita') content = activitiesPage(item, offset)
  else if (item && page === "personale") content = personnel(item, offset)
  else if (page === "oggi") content = dashboard(id, items)
  else if (page === 'calendario') {
    const day = Number(offset)
    const valid = Number.isInteger(day) && Math.abs(day) < 365000
    const offsetDay = valid ? day : 0
    if (item?.phases) {
      const state = monthState(item, offsetDay, filter)
      const { phase, selected, footer } = state
      if (!phase || selected < phase || (doctor && phase > 1 && phase < finalPhase)) {
        content = snapshot(item, offsetDay, state)
      } else if (phase === 1) {
        content = wishPage(item, offsetDay, footer)
      } else {
        content = calendar(id, offsetDay, doctor, items, footer)
      }
      const agenda = selected === phase && (phase === finalPhase || !doctor && phase >= received)
      if (agenda) content += week(item, offsetDay, doctor, visibleSlots)
      content = `<div class="cycle"><div class="line">
        ${agenda ? siteFilter(item) : ''}
        <a id="today" href="#${id}/calendario/0">Oggi</a></div>
        ${phase > 0 && selected === phase ? `<div id="issues" aria-live="polite">${alerts(item)}</div>` : ''}
        ${content}${selected === phase && phase === 1 ? deadline(item,state.key) : ''}
        ${months(item, offsetDay, state)}</div>`
    } else {
      content = item && filter === 'desiderata' ? wishPage(item, offsetDay)
        : calendar(id, offsetDay, filter === 'me', items)
    }
  } else content = preview(page, id, items)

  return `<div class="shell${item ? ' folders' : ''}">
    <nav aria-label="Sezioni">${navigation(page, id)}</nav>
    <main class="${item ? 'local' : ''}">
      ${item ? '' : `<div class="label">${format(0)} · Demo</div>`}
      <h1>${page === 'calendario' && item?.phases
        ? `<button id="chooseMonth" aria-haspopup="dialog" aria-controls="yearMenu"
            title="Scegli mese e anno">${icon('calendar-days')}${title}${icon('chevron-right')}</button>`
        : title}</h1>
      ${item && page === 'personale'
        ? '<small class="demoNote">Demo locale · Solo dati di prova</small>' : ''}
      ${content}
    </main>
    <nav aria-label="Navigazione mobile">${navigation(page, id, true)}</nav>
  </div>`
}
