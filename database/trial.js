// TM-075. Dati esclusivamente fittizi, ricreati a ogni ripristino.
import { slots } from './agenda.js'

const january = n => '2027-01-' + String(n).padStart(2, '0')
const people = [
  'Villa Andrea', 'Riva Marta', 'Conti Luca', 'Bassi Giulia',
  'Moretti Paolo', 'Russo Elena', 'Galli Matteo', 'Fontana Sara',
  'Neri Davide', 'Greco Alessia', 'Marini Roberto', 'Costa Irene',
  'Barbieri Francesco', 'Fiore Anna', 'Rossi Nicola', 'Bellini Chiara',
  'Serra Tommaso', 'Sala Valentina', 'Orlandi Simone', 'Pellegrini Laura'
]

function doctor(name, index) {
  const [last, first] = name.split(' ')
  const terms = {
    start: '2026-12-01', end: '', mode: 'Come il reparto',
    sites: { 4: 'Esclusa' }, days: [], hours: ''
  }
  return {
    id: index + 1, version: 1, mine: index === 0,
    first, last, code: first[0] + last[0], serial: '', email: '',
    profile: index < 16 ? 1 : 2, start: '', end: '', rules: [],
    // Villa, Riva e Conti sono i tre medici che operano anche al CTO.
    terms: index < 3 ? [] : [terms]
  }
}

function activity(id, name, code, color, site, from, to, min) {
  const days = [0, 1, 2, 3, 4]
  if (to < from) days.push(5, 6)
  return {
    id, name, code, color, sites: [site],
    explicit: false, countTrainees: false,
    defaults: { 1: 'Autonomo', 2: 'Solo in affiancamento' },
    rules: [{
      id: 1, site, from, to, min, days, repeat: 'week',
      start: january(1), end: january(31), max: 0, autonomy: 0,
      profile: 0, festival: 'normal', pauses: [], changes: {}
    }]
  }
}

// Giorno, medico, tipo, esito, priorità, eventuali orari e attività.
function requests() {
  const pending = 'pending', approved = 'approved', agreed = 'agreed'
  const high = 'Importante'
  const list = [
    [1, 11, 'off', approved],
    [2, 9, 'holiday', approved],
    [2, 7, 'off'],
    [3, 1, 'holiday'],
    [3, 8, 'permit', agreed, high, '09:00', '11:00'],
    [4, 6, 'unavailable', approved, high],
    [4, 17, 'prefer'],
    [5, 14, 'holiday', approved],
    [6, 10, 'recovery', agreed, 'Ordinaria', '14:00', '16:00'],
    [7, 15, 'avoid', pending, 'Ordinaria', '', '', 3],
    [8, 1, 'off'],
    [8, 2, 'holiday', pending, high],
    [8, 16, 'prefer'],
    [9, 13, 'holiday', agreed, high],
    [10, 18, 'off', approved],
    [10, 20, 'unavailable', pending, 'Indispensabile', '08:00', '12:00'],
    [11, 19, 'off'],
    [12, 4, 'holiday'],
    [12, 5, 'off'],
    [12, 12, 'permit', pending, 'Ordinaria', '15:00', '17:00'],
    [13, 9, 'prefer', approved],
    [14, 1, 'prefer', pending, 'Ordinaria', '', '', 1],
    [15, 7, 'recovery', approved, 'Ordinaria', '10:00', '12:00'],
    [16, 6, 'unavailable', pending, 'Indispensabile', '22:00', '06:00'],
    [17, 3, 'holiday', agreed],
    [17, 10, 'off', approved],
    [18, 18, 'holiday'],
    [19, 17, 'avoid'],
    [20, 8, 'off', approved, high],
    [20, 1, 'permit', pending, 'Ordinaria', '10:00', '12:00'],
    [21, 11, 'unavailable', approved, high],
    [22, 2, 'off'],
    [22, 3, 'off'],
    [23, 16, 'holiday', approved],
    [24, 12, 'prefer', pending, 'Ordinaria', '', '', 3],
    [25, 13, 'permit', agreed, high, '11:00', '13:00'],
    [26, 15, 'off'],
    [27, 19, 'holiday'],
    [27, 20, 'holiday', agreed],
    [28, 14, 'off', pending, high]
  ]
  return list.map((row, i) => {
    const [day, person, kind, status = pending, level = 'Ordinaria',
      from = '', to = '', activity] = row
    const task = activity || (['prefer', 'avoid'].includes(kind) ? 2 : 0)
    const days = [january(day)]
    return {
      id: i + 1, person, kind, days, from, to, task, level,
      status, granted: status === pending ? [] : [...days],
      created: '2026-12-29', history: [{
        date: '2026-12-29T10:00:00Z', actor: 'Demo',
        action: 'Situazione iniziale', status
      }]
    }
  })
}

function assignments(unit) {
  // Giorni con copertura completa, parziale e una guardia da sostituire.
  const plan = [
    [8, 2, [4, 9, 15]], [8, 3, [11]],
    [12, 1, [1, 2]], [12, 2, [10, 8, 11]], [12, 3, [13]],
    [14, 1, [1, 3]], [14, 2, [7, 5, 14]], [14, 3, [9]],
    [16, 3, [6]]
  ]
  for (const [day, task, ids] of plan) {
    const slot = slots(unit, january(day)).find(s => s.task === task)
    const { site, from, to } = slot
    unit.bookings[slot.key] = ids.map(person => ({
      person, source: 'reparto', site, from, to
    }))
  }
}

export function sample() {
  const entity = 'asstgp'
  const sites = [{ id: 3, name: 'Pini', entity }, { id: 4, name: 'CTO', entity }]
  const unit = {
    id: 3, version: 1, entity, owner: 'demo', step: 2, config: {},
    name: 'Chirurgia della Mano', code: 'Demo 20', role: 'Responsabile',
    periods: sites.map(s => ({ site: s.id, start: '', end: '' })),
    profiles: [
      { id: 1, name: 'Dirigente medico', active: true },
      { id: 2, name: 'Medico specializzando', active: true }
    ],
    staff: people.map(doctor),
    tasks: [
      activity(1, 'Sala operatoria', 'SO', '#228574', 4, '08:00', '14:00', 2),
      activity(2, 'Ambulatorio mano', 'AM', '#4386bf', 3, '14:00', '18:00', 3),
      activity(3, 'Guardia notturna', 'GN', '#a16baa', 3, '20:00', '08:00', 1)
    ],
    bookings: {}, leave: requests(), leavePolicy: { preferences: true }
  }
  assignments(unit)
  return { sites, units: [unit], nextUnit: 4 }
}
