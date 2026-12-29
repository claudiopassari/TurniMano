import { ensure, key } from './registry.js'

// Gli ID dei suggerimenti restano compatibili con le versioni precedenti.
export const defaults = [
  'Dirigente medico', 'Medico specializzando', 'Infermiere',
  'Coordinatore infermieristico', 'OSS', 'Fisioterapista'
]

export function suggestions(unit) {
  const saved = unit.profiles || []
  return defaults.map((name, i) => ({ id: i + 1, name }))
    .filter(p => !saved.some(s => s.id === p.id || key(s.name) === key(p.name)))
}

export function byName(unit, name) {
  return unit.profiles?.find(p => key(p.name) === key(name))
}

// Nessuna scrittura durante la digitazione o la lettura del file.
export function checkQualification(unit, name, previous) {
  if (!name) return 0
  ensure(key(name) && name.length <= 80,
    'Inserisci una qualifica valida, massimo 80 caratteri.')
  const found = byName(unit, name)
  ensure(!found || found.active || found.id === previous,
    'Qualifica inattiva. Riattivala nelle impostazioni del personale.')
  return found?.id || 0
}

// Eseguito nella stessa transazione delle schede, anche per Excel.
export function assignQualification(unit, name, previous) {
  const existing = checkQualification(unit, name, previous)
  if (existing || !name) return existing
  const profiles = unit.profiles || []
  const suggested = suggestions(unit).find(p => key(p.name) === key(name))
  const next = Math.max(defaults.length, ...profiles.map(p => p.id)) + 1
  const added = { ...(suggested || { id: next, name }), active: true }
  unit.profiles = [...profiles, added]
  return added.id
}
