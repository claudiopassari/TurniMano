import { suggestions } from './qualifications.js'
import { ensure } from './registry.js'
import { staff, effective, checkHours, savePeople } from './people.js'
import { standard, updateStandard } from './schedule.js'

// Proposte mediche disponibili subito, salvate al primo utilizzo.
export function titlesFor(unit) {
  const active = (unit.profiles || []).filter(r => r.active)
  return active.concat(suggestions(unit).filter(r => r.id <= 2))
}

export function locked(person) {
  return Boolean(effective(person.terms)?.end)
}

// La griglia conserva soltanto le differenze, mai indici di riga.
export function matrixChanges(unit, patches) {
  const people = new Map(staff(unit).map(p => [p.id, p]))
  const entries = []
  const titles = titlesFor(unit)
  for (const [id, patch] of patches) {
    const p = people.get(id)
    ensure(p, 'Scheda non disponibile.')
    const next = { ...p }
    let qualification
    if (patch.profile !== undefined) {
      const title = titles.find(r => r.id === patch.profile)
      ensure(!patch.profile || title, 'Qualifica disattivata.')
      qualification = title?.name || ''
    }
    if (patch.hours !== undefined || patch.sites) {
      ensure(!locked(p), 'Modifica i periodi temporanei nella scheda personale.')
      const current = standard(p)
      const hours = patch.hours ?? current?.hours ?? ''
      checkHours(hours)
      const sites = { ...current?.sites, ...patch.sites }
      next.terms = updateStandard(p, { hours, sites })
    }
    entries.push({ person: next, qualification, confirmed: true })
  }
  return entries
}

export function saveMatrix(unit, patches) {
  const entries = matrixChanges(unit, patches)
  ensure(entries.length, 'Nessuna modifica da salvare.')
  return savePeople(unit.id, entries)
}
