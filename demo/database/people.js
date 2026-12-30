// Anagrafica locale. Nessuna dipendenza da account o componenti grafici.
import { assignQualification } from './qualifications.js'
import { ensure, key, today, transaction } from './registry.js'

export const statuses = ['Da verificare', 'Autonomo',
  'Solo in affiancamento', 'Non abilitato']

export const places = ['Consentita', 'Preferenziale', 'Esclusa']
export const limits = [
  'Esonero notti', 'Esonero festivi', 'Esonero reperibilità',
  'Massimo mensile', 'Altro vincolo'
]

export function staff(unit) {
  return unit.staff || []
}

export function profile(unit, id) {
  return unit.profiles?.find(p => p.id === id)
}

export function fullName(person) {
  return person.last + ' ' + person.first
}

export function active(row, day = today()) {
  return (!row.start || row.start <= day) && (!row.end || day <= row.end)
}

// La decorrenza più recente prevale. Alla scadenza torna il valore base.
export function effective(list, day = today()) {
  return list?.filter(r => active(r, day))
    .sort((a, b) => b.start.localeCompare(a.start))[0]
}

export function hoursAt(unit, person, day = today()) {
  const personal = effective(person.terms, day)
  return personal?.hours || effective(unit.hours, day)?.hours || ''
}

export function siteAt(person, site, day = today()) {
  return effective(person.terms, day)?.sites?.[site] || places[0]
}

export function statusAt(unit, person, task, day = today()) {
  const override = person.rules?.find(r =>
    r.type === 'Attività' && r.task === task.id && active(r, day))
  return override?.value || task.defaults[person.profile] || statuses[0]
}

export function clean(text) {
  return text.trim().replace(/\s+/g, ' ')
}

export function uniqueCode(first, last, others) {
  const initials = key(first).slice(0, 1) + key(last).slice(0, 1)
  if (!initials) return ''
  const used = new Set(others.map(p => key(p.code)))
  let candidate = initials
  for (let n = 2; used.has(candidate); n++) candidate = initials + n
  return candidate.toUpperCase()
}

export const sameName = (a, b) =>
  key(a.first) === key(b.first) && key(a.last) === key(b.last)

export function checkHours(value) {
  if (value === '') return
  const n = Number(value)
  ensure(n > 0 && n <= 168 && /^\d{1,3}(\.\d{1,2})?$/.test(value),
    'Indica ore settimanali valide, con al massimo due decimali.')
}

function dates(row) {
  ensure(!row.start || !row.end || row.start <= row.end,
    'La data finale deve seguire o coincidere con quella iniziale.')
}

function checkPeriods(list) {
  const seen = new Set()
  for (const row of list) {
    dates(row)
    ensure(row.start && !seen.has(row.start),
      'Ogni orario deve avere una decorrenza distinta.')
    seen.add(row.start)
    checkHours(row.hours)
  }
}

function checkRules(unit, rules) {
  for (const [i, rule] of rules.entries()) {
    dates(rule)
    ensure(rule.start, 'Indica la decorrenza del vincolo.')
    if (rule.type === 'Attività') {
      ensure(unit.tasks?.some(t => t.id === rule.task),
        'Seleziona un’attività configurata.')
      ensure(statuses.includes(rule.value), 'Specifica l’abilitazione.')
    }
    if (rule.type === 'Massimo mensile') {
      ensure(rule.name && /^\d+$/.test(rule.value),
        'Indica il tipo di turno e il massimo mensile.')
    }
    if (rule.type === 'Altro vincolo') {
      ensure(rule.name, 'Descrivi il vincolo operativo.')
    }
    const conflict = rules.slice(0, i).some(r =>
      r.type === rule.type && r.task === rule.task
      && key(r.name) === key(rule.name)
      && (!r.end || rule.start <= r.end) && (!rule.end || r.start <= rule.end))
    ensure(!conflict, 'Periodi sovrapposti per lo stesso vincolo o attività.')
  }
}

// Stessi controlli in anteprima Excel e prima della scrittura definitiva.
export function validatePerson(unit, person, others, confirmed = false) {
  const { first, last, email, serial, code } = person
  ensure(first && last && first.length <= 80 && last.length <= 80,
    'Servono nome e cognome, massimo 80 caratteri ciascuno.')
  ensure(key(code) && code.length <= 12, 'La sigla deve avere da 1 a 12 caratteri.')
  ensure(!others.some(p => key(p.code) === key(code)), 'Sigla già usata.')
  ensure(!email || (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    && email.length <= 160), 'Email non valida.')
  ensure(!email || !others.some(p => p.email === email), 'Email già presente.')
  ensure(!serial || (key(serial) && serial.length <= 40),
    'La matricola deve contenere lettere o numeri, massimo 40 caratteri.')
  ensure(!serial || !others.some(p => key(p.serial) === key(serial)),
    'Matricola già presente.')
  ensure(!person.profile || profile(unit, person.profile)?.active ||
    staff(unit).some(p => p.id === person.id && p.profile === person.profile),
  'Qualifica assente o disattivata.')
  ensure(!person.mine || !others.some(p => p.mine),
    'Scollega prima la scheda associata al profilo demo.')
  ensure(confirmed || !others.some(p => sameName(p, person)),
    'Esiste un omonimo. Verifica e conferma che sia una persona distinta.')
  dates(person)
  checkPeriods(person.terms)
  checkRules(unit, person.rules)
}

export function editUnit(id, update) {
  return transaction(state => {
    const unit = state.units.find(u => u.id === id)
    ensure(unit, 'Reparto non disponibile.')
    return update(unit)
  })
}

export function savePeople(id, entries) {
  return editUnit(id, unit => {
    unit.staff ??= []
    const previous = unit.profiles
    for (const { person: input, confirmed, qualification } of entries) {
      const person = { ...input }
      const current = unit.staff.find(p => p.id === person.id)
      ensure(!person.id || current, 'Scheda non disponibile.')
      if (qualification !== undefined) {
        person.profile = assignQualification(unit, qualification, current?.profile)
      }
      const others = unit.staff.filter(p => p.id !== person.id)
      validatePerson(unit, person, others, confirmed)
      const record = {
        ...person, id: person.id || unit.staff.length + 1,
        version: (current?.version || 0) + 1
      }
      // Le revisioni operative non duplicano foto e recapiti privati.
      const { terms, rules, start, end, profile } = record
      const profileName = unit.profiles?.find(p => p.id === profile)?.name
      const change = { terms, rules, start, end, profile, profileName }
      record.history = [...(current?.history || [])]
      record.history.push({
        ...change, date: new Date().toISOString(), author: 'demo'
      })
      if (current) Object.assign(current, record)
      else unit.staff.push(record)
    }
    if (unit.profiles !== previous) {
      unit.profileHistory ??= []
      unit.profileHistory.push({
        date: new Date().toISOString(), profiles: unit.profiles
      })
    }
    unit.step = 2
  })
}

export function saveSettings(id, hours, tasks) {
  return editUnit(id, unit => {
    checkPeriods(hours)
    const names = new Set()
    for (const task of tasks) {
      const name = key(task.name)
      ensure(name && !names.has(name), 'Attività vuota o duplicata.')
      names.add(name)
    }
    unit.settingsHistory ??= []
    unit.settingsHistory.push({
      date: new Date().toISOString(), author: 'demo', hours, tasks
    })
    unit.hours = hours
    unit.tasks = tasks
  })
}
