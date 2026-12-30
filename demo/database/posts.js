// Un'unica squadra anche nelle attività trasversali. Le qualifiche diverse
// da quelle mediche corrispondono solo al proprio posto.
export function staffing(needs) {
  return {
    needs, min: Object.values(needs).reduce((a,b) => a + b, 0),
    max: 0, autonomy: 0, profile: 0
  }
}

export function accepts(needs, profile) {
  return !!needs[profile] || profile === 1 && !!needs[2]
}

export function vacancies(needs, people) {
  const counts = {}
  for (const p of people) counts[p.profile] = (counts[p.profile] || 0) + 1
  const extra = Math.max(0, (counts[1] || 0) - (needs[1] || 0))
  const gaps = {}
  for (const [id, n] of Object.entries(needs)) {
    const gap = n - (counts[id] || 0) - (id === '2' ? extra : 0)
    if (gap > 0) gaps[id] = gap
  }
  return { gaps, missing: Object.values(gaps).reduce((a,b) => a + b, 0) }
}

export function rank(gaps, person) {
  if (gaps[person.profile]) return person.profile === 1 ? 0 : 1
  return person.profile === 1 && gaps[2] ? 2 : 3
}

export function weekly(id, sites, needs, days, from, to, start) {
  return { id, site: sites[0], sites, ...staffing(needs), days, from, to,
    repeat: 'week', start, end: '', festival: 'normal', pauses: [], changes: {} }
}

export function demoPosts(start = '2026-11-01') {
  function post(id, name, code, color, sites, from, to, senior, junior) {
    const needs = { 1: senior, 2: junior }
    const days = to < from || id === 5 ? [0,1,2,3,4,5,6] : [0,1,2,3,4]
    return { id, name, code, color, sites, needs, nextRule: 2,
      countTrainees: true, defaults: { 1: 'Autonomo', 2: 'Autonomo' },
      rules: [weekly(1, sites, needs, days, from, to, start)] }
  }
  return [
    post(1,'Sala operatoria 1','SO1','#228574',[3],'08:00','14:00',1,1),
    post(4,'Sala operatoria 2','SO2','#228574',[3],'08:00','14:00',1,1),
    post(5,'Degenza','DEG','#df8ea3',[3],'08:00','16:00',1,1),
    post(2,'Ambulatorio Pini','AMB-P','#4386bf',[3],'14:00','18:00',1,2),
    post(6,'Ambulatorio CTO','AMB-C','#4386bf',[4],'08:00','14:00',1,1),
    post(8,'Farmacia','FAR','#d49339',[3,4],'09:00','12:00',1,0),
    post(3,'Guardia Pini','G-P','#a16baa',[3],'20:00','08:00',1,0),
    post(7,'Guardia CTO','G-C','#a16baa',[4],'20:00','08:00',1,0)
  ]
}

// Le demo salvate mantengono sia gli incarichi sia le eventuali personalizzazioni.
export function upgradePosts(u) {
  if (!u?.phases || u.posts) return
  u.posts = true
  if (u.activityHistory?.length || u.tasks.length !== 3) return
  const next = demoPosts('2027-03-01')
  for (const task of next) {
    const before = u.tasks.find(t => t.id === task.id)
    if (!before) continue
    const rule = before.rules[0]
    const last = Object.keys(u.bookings).filter(k => k.endsWith('/' + task.id + '/1'))
      .map(k => k.slice(0,10)).sort().at(-1)
    if (last && last >= '2027-03-01') return
    task.rules[0].id = 2
    task.nextRule = 3
    task.rules.unshift({ ...rule, end: '2027-02-28', archived: true,
      title: before.name, code: before.code })
  }
  u.tasks = next
}

// Le modifiche alla serie decorrono dopo gli incarichi registrati.
export function lastBooking(unit, task) {
  return Object.keys(unit.bookings || {}).filter(k => unit.bookings[k].length &&
    Number(k.split('/')[1]) === task.id).map(k => k.slice(0,10)).sort().at(-1)
}

export function newSeries(old, data, start) {
  const { sites, needs, shifts } = data
  const rules = []
  const active = (old.rules || []).filter(r => !r.archived)
  let next = Math.max(old.nextRule || 1, ...(old.rules || []).map(r => r.id + 1))
  const same = JSON.stringify(needs) === JSON.stringify(old.needs) &&
    String(old.sites) === String(sites)
  const keep = new Set()
  for (const shift of shifts) {
    const before = active.find(r => r.id === shift.id)
    if (same && before && before.from === shift.from && before.to === shift.to &&
      String(before.days) === String(shift.days)) {
      rules.push(before)
      keep.add(before.id)
    } else {
      rules.push(weekly(next++, sites, needs, shift.days, shift.from, shift.to, start))
    }
  }
  for (const r of old.rules || []) {
    if (keep.has(r.id)) continue
    if (r.archived) rules.push(r)
    else if (r.start < start) {
      const prev = new Date(Date.parse(start) - 86400000).toISOString().slice(0,10)
      rules.push({ ...r, end: prev, archived: true, title: old.name, code: old.code })
    }
  }
  return { ...old, sites, needs, rules, nextRule: next, countTrainees: true,
    defaults: { 1: 'Autonomo', 2: 'Autonomo', ...old.defaults } }
}
