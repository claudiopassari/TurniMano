import { key, ensure } from './registry.js'
import { clean, staff, uniqueCode, sameName, validatePerson } from './people.js'

// Non separare i nomi composti usando gli spazi.
export function readNames(text) {
  ensure(text.length <= 500000, 'Incolla al massimo 1.000 righe.')
  const rows = text.split(/\r\n?|\n/).filter(s => s.trim())
    .map(line => line.split('\t').map(clean))
  ensure(rows.every(row => row.length === 2),
    'Copia solo le due colonne Cognome e Nome.')
  const header = rows[0]?.map(key).join(',')
  const reverse = header === 'nome,cognome'
  if (reverse || header === 'cognome,nome') rows.shift()
  ensure(rows.length && rows.length <= 1000, 'Servono da 1 a 1.000 persone.')
  return rows.map(([a, b]) =>
    reverse ? { first: a, last: b } : { first: b, last: a })
}

export function previewNames(unit, names) {
  const others = [...staff(unit)]
  return names.map(({ first, last }) => {
    const person = {
      first: clean(first), last: clean(last), profile: 0,
      code: uniqueCode(first, last, others),
      serial: '', email: '', terms: [], rules: [], start: '', end: ''
    }
    const match = others.find(p => sameName(p, person))
    try {
      validatePerson(unit, person, others, true)
      others.push(person)
      return { person, match }
    } catch (error) {
      return { person, error: error.message }
    }
  })
}
