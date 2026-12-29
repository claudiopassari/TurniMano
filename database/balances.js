import { ensure, today } from './registry.js'
import { editUnit, staff } from './people.js'
import { entries, official, span } from './availability.js'

export function history(unit, person, months, date = today()) {
  const cutoff = new Date(date + 'T12:00Z')
  const d = cutoff.getUTCDate()
  cutoff.setUTCDate(1)
  cutoff.setUTCMonth(cutoff.getUTCMonth() - months)
  const last = new Date(cutoff)
  last.setUTCMonth(last.getUTCMonth() + 1, 0)
  cutoff.setUTCDate(Math.min(last.getUTCDate(), d))
  const start = cutoff.toISOString().slice(0, 10)
  const rows = entries(unit).filter(r => r.person === person && r.created > start
    && r.created <= date && !['withdrawn', 'revoked'].includes(r.status))
  const requested = new Set(rows.flatMap(r => r.days))
  const granted = new Set(rows.flatMap(r => r.granted))
  return {
    requests: rows.length, requested: requested.size, granted: granted.size,
    declined: rows.filter(r => r.status === 'declined').length,
    partial: rows.filter(r => r.granted.length && r.days.length > r.granted.length).length
  }
}

// Il saldo di partenza include già la data di riferimento.
// Le ferie sono giorni civili selezionati. Le altre voci sono ore.
export function balance(unit, person, kind, date = today()) {
  const base = unit.balances?.[person]?.[kind]
  let used = 0
  let future = 0
  let pending = 0
  for (const r of entries(unit)) {
    if (r.person !== person || kind !== r.kind) continue
    const days = r.status === 'pending' ? r.days : r.granted
    for (const day of days) {
      const [a, b] = span(day, r)
      const n = kind === 'holiday' ? 1 : (b - a) / 60
      if (['pending', 'agreed'].includes(r.status)) pending += n
      if (r.status !== 'approved') continue
      if (day > date) future += n
      else if (base && day > base.date) used += n
    }
  }
  return { base, remaining: base ? base.value - used : null, future, pending }
}

export function saveBalance(id, kind, date, amount) {
  return editUnit(id, unit => {
    const p = staff(unit).find(p => p.mine)
    ensure(p && official.includes(kind), 'Collega prima il tuo profilo demo.')
    ensure(date && date <= today(), 'Usa una data già trascorsa o quella odierna.')
    ensure(amount !== '' && Number.isFinite(Number(amount)), 'Indica il saldo.')
    unit.balances ??= {}
    unit.balances[p.id] ??= {}
    unit.balances[p.id][kind] = { date, value: Number(amount) }
  })
}
