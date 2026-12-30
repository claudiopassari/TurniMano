import { today } from '../database/registry.js'
import { fullName, staff } from '../database/people.js'
import {
  colleagues, policy, preference, priority, requestTypes
} from '../database/availability.js'
import { prepare, risks } from '../database/requests.js'
import { escape as esc } from './common.js'
import { input, select, value } from './fields.js'
import { checked, tick } from './bands.js'

const weekdays = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']
const hourly = kind => ['permit', 'recovery'].includes(kind)

export function requestForm(unit, me, day) {
  const people = staff(unit).map(p => [p.id, fullName(p) + ' · ' + p.code])
  people.sort((a, b) => a[1].localeCompare(b[1], 'it'))
  if (people.length > 1) people.unshift(['', 'Scegli un medico'])
  const options = Object.entries(requestTypes(unit)).filter(([k]) =>
    !preference(k) || (!unit.posts && policy(unit).preferences))
  if (unit.posts && policy(unit).preferences) options.push(['activity', 'Attività'])
  const tasks = unit.tasks?.map(t => [t.id, t.name]) || []
  const picker = select('Medico', 'doctor', people)
  const name = me ? `<strong>${esc(fullName(me))}</strong>` : picker
  return `<section class="requestPanel">
    <div class="requestTitle"><h2>Nuova richiesta</h2>
      <button id="reviewQueue" class="light" type="button" hidden></button>
    </div>
    <form id="requestForm">
      <div class="basicRequest">
        ${name}
        ${select('Richiesta', 'kind', options)}
        ${input('Data', 'start', day || today(), 'type="date" required')}
      </div>
      <div id="targetTask" hidden>
        ${tasks.length ? select('Attività', 'task', tasks) :
          '<small>Configura prima un’attività.</small>'}
        ${unit.posts ? select('Preferenza', 'way', [
          ['prefer', 'Voglio fare'], ['avoid', 'Voglio evitare']
        ]) : ''}
      </div>
      <div class="requestChecks">
        ${tick('period', 1, 'Più giorni', false)}
        ${tick('timed', 1, 'Fascia oraria', false)}
      </div>
      <div id="dateRange" hidden>
        ${input('Fino al giorno incluso', 'end', '', 'type="date"')}
        <details><summary>Solo alcuni giorni della settimana</summary>
          <div class="week">
            ${weekdays.map((d, i) => tick('week', i, d, false)).join('')}
          </div>
          <small>Senza spunte valgono tutti i giorni.</small>
        </details>
      </div>
      <div class="pair times" id="requestTimes" hidden>
        ${input('Dalle', 'from', '', 'type="time"')}
        ${input('Alle', 'to', '', 'type="time"')}
      </div>
      <small id="requestNote"></small>
      <small id="others"></small>
      <div id="forecast" role="status"></div>
      <div class="line">
        ${select('Priorità', 'level', priority)}
        <button id="sendRequest">Invia richiesta</button>
      </div>
    </form></section>`
}

function selectedKind(fields) {
  return fields.kind.value === 'activity' ? fields.way.value : fields.kind.value
}

export function readRequest(form, me) {
  const get = name => value(form, name)
  const kind = selectedKind(form.elements)
  const timed = !form.querySelector('#requestTimes').hidden
  const range = form.elements.period.checked
  return {
    person: me?.id || Number(get('doctor')), kind, level: get('level'),
    start: get('start'), end: range ? get('end') : '',
    weekdays: range ? checked(form, 'week') : [],
    from: timed ? get('from') : '', to: timed ? get('to') : '',
    task: preference(kind) && form.elements.task ? Number(get('task')) : 0
  }
}

function otherRequests(unit, me, day) {
  if (!me || !day) return ''
  const list = colleagues(unit, me.id, day)
  if (list === null) return ''
  const title = 'Altri colleghi che chiedono tempo libero il '
    + day.split('-').reverse().join('/') + ' · '
  if (!Array.isArray(list)) return title + list
  return title + (list.map(id => fullName(staff(unit).find(p => p.id === id)))
    .join(', ') || '0')
}

export function bindRequestForm(form, unit, me) {
  const fields = form.elements
  function update(event) {
    const kind = selectedKind(fields)
    const range = fields.period.checked
    const timed = hourly(kind) || (kind !== 'holiday' && fields.timed.checked)
    fields.timed.closest('label').hidden = kind === 'holiday' || hourly(kind)
    form.querySelector('#targetTask').hidden = !preference(kind)
    form.querySelector('#dateRange').hidden = !range
    form.querySelector('#requestTimes').hidden = !timed
    fields.end.disabled = !range
    fields.end.required = range
    fields.from.disabled = fields.to.disabled = !timed
    fields.from.required = fields.to.required = timed
    fields.end.min = fields.start.value
    const note = form.querySelector('#requestNote')
    note.textContent = kind === 'holiday' ? 'Le ferie richiedono autorizzazione ufficiale.'
      : preference(kind) ? 'Questa preferenza non blocca un turno.' : ''
    if (timed && fields.from.value && fields.to.value &&
      fields.to.value < fields.from.value) note.textContent += ' Fine il giorno dopo.'
    form.querySelector('#others').textContent =
      otherRequests(unit, me, fields.start.value)
    const preview = form.querySelector('#forecast')
    preview.textContent = ''
    if (form.querySelector(':invalid')) return
    const data = readRequest(form, me)
    if (!data.person) return
    try {
      const row = prepare(unit, data)
      const warnings = risks(unit, row)
      if (warnings.length) {
        preview.textContent = 'Possibile scopertura o turno già assegnato. '
          + 'Puoi inviare comunque la richiesta al referente.'
      }
    } catch (issue) {
      if (event) preview.textContent = issue.message
    }
  }
  // Anticipa le scoperture. Gli errori di compilazione attendono una scelta.
  form.onchange = update
  update()
}

export function rulesForm(unit) {
  const rules = policy(unit)
  const choices = [
    ['anonymous', 'Anonima · solo conteggio'],
    ['private', 'Privata · solo le proprie'],
    ['shared', 'Condivisa · anche i nomi']
  ]
  const approvals = Object.entries(requestTypes(unit)).map(([id, name]) =>
    tick('auto', id, name, rules.auto.includes(id)))
  const caps = priority.map((level, i) =>
    input(level, 'cap' + i, rules.limits[level] || '',
      'type="number" step="1" min="1" placeholder="Nessun limite"'))
  return `<form id="requestPolicy" class="requestPanel">
    <section><h2>Visibilità e preferenze</h2>
      ${select('Vista dei colleghi', 'visibility', choices, rules.visibility)}
      <small>Nei gruppi piccoli anche un conteggio può suggerire un’identità.</small>
      ${tick('preferences', 1, 'Consenti preferenze di turno', rules.preferences)}
      <small>Se le disattivi restano nello storico e non influenzano le scelte.</small>
    </section>
    <section><h2>Convalida automatica</h2>
      <small>Solo in assenza di conflitti rilevati. Per le ferie
        vale come accordo interno. L’autorizzazione resta separata.</small>
      <div class="policyOptions">${approvals.join('')}</div>
    </section>
    <section ${unit.posts ? 'hidden' : ''}><h2>Limiti mensili per medico</h2>
      <small>Ogni richiesta attiva conta una volta per mese interessato.</small>
      <div class="basicRequest">${caps.join('')}</div>
    </section>
    <div class="line actions"><button>Salva regole</button></div>
  </form>`
}

export function readPolicy(form) {
  const limits = {}
  priority.forEach((level, i) => { limits[level] = Number(value(form, 'cap' + i)) })
  return {
    visibility: value(form, 'visibility'), preferences: form.elements.preferences.checked,
    auto: Array.from(form.querySelectorAll('[name=auto]:checked'), el => el.value),
    limits
  }
}
