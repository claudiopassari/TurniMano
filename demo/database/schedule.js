import { active, effective, places } from './people.js'
import { registry, today } from './registry.js'

export function openSites(unit) {
  const ids = new Set(unit.periods.filter(p => active(p)).map(p => p.site))
  return registry.sites.filter(s => ids.has(s.id))
}

export function standard(person) {
  return effective(person.terms.filter(row => !row.end))
}

export function emptyTerms() {
  return {
    start: today(), end: '', mode: 'Come il reparto',
    sites: {}, days: [], hours: ''
  }
}

// La modifica ordinaria non riscrive periodi passati o già programmati.
export function updateStandard(person, change) {
  const old = standard(person)
  const next = { ...(old || emptyTerms()), ...change }
  const ordinary = !next.hours && next.mode === 'Come il reparto'
    && !next.days.length && Object.values(next.sites).every(v => v === places[0])
  if (!old && ordinary) return person.terms
  const rest = person.terms.filter(t => t !== old)
  if (old && old.start < today()) {
    // Conserva l'intervallo precedente fino a ieri.
    const d = new Date(today() + 'T12:00:00')
    d.setDate(d.getDate() - 1)
    const end = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    rest.push({ ...old, end: end.toISOString().slice(0, 10) })
    next.start = today()
  }
  return [...rest, next]
}
