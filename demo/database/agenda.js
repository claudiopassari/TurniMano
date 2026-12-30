function active(row, day) {
  return (!row.start || row.start <= day) && (!row.end || row.end >= day)
}

// Giorni civili, indipendenti dai cambi di ora legale del browser.
export const dayNumber = day => Date.parse(day + 'T00:00:00Z') / 86400000
export const dayString = n => new Date(n * 86400000).toISOString().slice(0, 10)
export const weekday = day => (dayNumber(day) % 7 + 10) % 7

export function repeats(rule, day) {
  if (!active(rule, day)) return false
  if (rule.repeat === 'once') return day === rule.start
  if (rule.repeat === 'month') return day.slice(-2) === rule.start.slice(-2)
  if (!rule.days.includes(weekday(day))) return false
  if (rule.repeat === 'week') return true
  const monday = dayNumber(rule.start) - weekday(rule.start)
  return Math.floor((dayNumber(day) - monday) / 7) % 2 === 0
}

export function instance(unit, task, rule, day) {
  if ((!rule.archived && !task.sites.includes(rule.site)) || !repeats(rule, day)) return
  const sites = rule.sites || [rule.site]
  const open = date => sites.every(id => unit.periods.some(p =>
    p.site === id && active(p, date)))
  if (!open(day)) return
  const override = rule.changes?.[day]
  if (override?.skip) return
  if (!override) {
    if (rule.pauses.some(p => active(p, day))) return
    const holiday = unit.holidays?.includes(day)
    if (rule.festival === 'skip' && holiday) return
    if (rule.festival === 'only' && !holiday) return
  }
  const from = override?.from || rule.from
  const to = override?.to || rule.to
  const last = to < from ? dayString(dayNumber(day) + 1) : day
  if (to !== '00:00' && !open(last)) return
  return {
    key: [day, task.id, rule.id].join('/'),
    day, last, from, to, sites, site: rule.site, task: task.id, rule,
    changed: Boolean(override)
  }
}

export function slots(unit, day) {
  const list = []
  for (const task of unit.tasks || []) {
    for (const rule of task.rules || []) {
      const slot = instance(unit, task, rule, day)
      if (slot) list.push(slot)
    }
  }
  return list.sort((a, b) => a.from.localeCompare(b.from))
}

export function bookings(unit, slot) {
  return unit.bookings?.[slot.key] || []
}

// Una modifica della serie non sposta incarichi già registrati.
export function protectedDate(unit) {
  for (const [key, list] of Object.entries(unit.bookings || {})) {
    if (!list.length) continue
    const day = key.split('/')[0]
    const slot = slots(unit, day).find(s => s.key === key)
    if (!slot || list.some(b => b.from !== slot.from || b.to !== slot.to
      || b.site !== slot.site)) return day
  }
}
