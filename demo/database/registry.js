import { upgradePosts } from './posts.js'
import { account } from '../database/account.js'
// TM-035. Archivio della demo separato dalle note e dai backup 0.2.
import { protectedDate } from './agenda.js'

const scenario = new URLSearchParams(globalThis.location?.search).get('demo')
export const trialSize = scenario === '30' ? 30 : scenario === '20' ? 20 : 0
export const trial = trialSize > 0
const databaseName = trial ? 'TurniMano-prova-' + trialSize
  : 'TurniMano-reparti' + (account > 1 ? '-' + account : '')
let db, official, sample, historyModule
export let registry
export let catalog

export function key(text) {
  return text.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '')
}

export function today() {
  if (trial) return '2027-01-08'
  const date = new Date()
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

function initial() {
  return {
    revision: 0,
    sites: [],
    localEntities: [],
    units: [],
    requests: [],
    // Riservato ad incarichi futuri, senza concessione di permessi.
    entityRoles: [],
    ...(trial ? sample(trialSize) : {})
  }
}

export async function connect() {
  if (trialSize === 30) historyModule = await import('./timeline.js')
  if (trial) sample = (await import('./trial.js')).sample
  const response = await fetch(new URL('./enti.json', import.meta.url))
  if (!response.ok) throw new Error('catalog')
  official = await response.json()
  db = await new Promise((resolve, reject) => {
    const req = indexedDB.open(databaseName, 1)
    req.onupgradeneeded = () => req.result.createObjectStore('local')
    req.onerror = req.onblocked = () => reject(new Error('database'))
    req.onsuccess = () => resolve(req.result)
  })
  db.onversionchange = () => db.close()
  await transaction()
}

// Controllo revisione e modifica sono indivisibili, anche tra finestre.
export function transaction(change) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('local', change ? 'readwrite' : 'readonly')
    const store = tx.objectStore('local')
    const read = store.get('state')
    let state, reason, result
    tx.onabort = () => reject(reason || new Error('Salvataggio non riuscito.'))
    tx.oncomplete = () => {
      registry = state
      catalog = official.concat(state.localEntities)
      resolve(result)
    }
    read.onsuccess = () => {
      state = read.result || initial()
      // Ricalcola il profilo per questa finestra anche prima delle scritture.
      if (trial) {
        for (const p of state.units[0].staff) p.mine = p.id === (account || 1)
      }
      // Riserva i reparti demo e non riciclare mai gli ID eliminati.
      state.nextUnit ??= Math.max(2, ...state.units.map(u => u.id)) + 1
      // Migrazione 0.4. I due codici di esempio restano riservati.
      if (!state.localEntities) {
        const used = new Set(state.units.flatMap(u => u.periods.map(p => p.site)))
        state.sites = state.sites.filter(s =>
          s.id > 2 || s.entity !== 'asstgp' || used.has(s.id))
        state.localEntities = []
      }
      if (historyModule) upgradePosts(state.units[0])
      historyModule?.seedHistory(state)
      if (!change) return
      try {
        if (state.revision !== registry.revision) {
          throw new Error('Archivio modificato altrove. Ricarica prima di riprovare.')
        }
        result = change(state)
        if (historyModule) {
          if (!state.units[0].timeline) historyModule.seedHistory(state)
          else historyModule.trackHistory(state)
        }
        state.revision++
        store.put(state, 'state')
      } catch (error) {
        reason = error
        tx.abort()
      }
    }
  })
}

// Una sola transazione. Mantieni la revisione per proteggere le altre schede.
export function resetTrial() {
  ensure(trial && db?.name === databaseName, 'Ripristino non disponibile.')
  return transaction(state => {
    const revision = state.revision
    Object.assign(state, initial(), { revision })
  })
}

export function unit(id) {
  return registry?.units.find(item => item.id === id)
}

export function entity(id) {
  return catalog.find(item => item.id === id)
}

export function siteNames(record, date = today()) {
  const active = record.periods.filter(p =>
    (!p.start || p.start <= date) && (!p.end || date <= p.end))
  return active.map(p => registry.sites.find(s => s.id === p.site).name)
    .join(' · ') || 'Nessuna sede attiva oggi'
}

export function ensure(condition, message) {
  if (!condition) throw new Error(message)
}

// La chiusura riguarda la relazione tra reparto e sede, non gli altri reparti.
function periods(state, input, previous) {
  const result = []
  for (const { name, start, end } of input.periods) {
    ensure(key(name) && (!end || !start || end >= start),
      'Controlla nome, apertura e ultimo giorno di attività.')
    let site = state.sites.find(s =>
      s.entity === input.entity && key(s.name) === key(name))
    if (!site) {
      const id = Math.max(2, ...state.sites.map(s => s.id)) + 1
      site = { id, entity: input.entity, name }
      state.sites.push(site)
    }
    const overlap = result.some(p => p.site === site.id
      && (!end || p.start <= end) && (!p.end || start <= p.end))
    ensure(!overlap, 'Periodi sovrapposti per la sede ' + name + '.')
    result.push({ site: site.id, start, end })
  }
  ensure(result.length, 'Aggiungi almeno un presidio.')
  for (const old of previous || []) {
    ensure(result.some(p => p.site === old.site && p.start === old.start),
      'Conserva lo storico indicando la fine del periodo.')
  }
  return result
}

export function saveUnit(input, id) {
  return transaction(state => {
    const current = state.units.find(u => u.id === id)
    ensure(entity(input.entity) && (!id || current?.entity === input.entity),
      'Seleziona un ente del catalogo.')
    ensure(key(input.name) && ['Responsabile', 'Amministratore'].includes(input.role),
      'Inserisci il nome del reparto e dichiara il tuo ruolo.')
    const duplicate = state.units.some(u => u.entity === input.entity
      && u.id !== id && key(u.name) === key(input.name))
    ensure(!duplicate, 'Reparto già presente. Aprilo da I miei reparti.')
    const item = current || {
      id: state.nextUnit++, step: 2, owner: 'demo',
      config: {}, ...(account ? { posts: true, leavePolicy: { preferences: true }, profiles: [
        { id: 1, name: 'Dirigente medico', active: true },
        { id: 2, name: 'Medico specializzando', active: true }
      ] } : {})
    }
    item.version = (item.version || 0) + 1
    item.entity = input.entity
    item.name = input.name
    item.code = input.code
    item.role = input.role
    item.periods = periods(state, input, current?.periods)
    const booked = protectedDate(item)
    ensure(!booked, 'Controlla le assegnazioni del ' + booked + ' prima di chiudere.')
    if (!current) state.units.push(item)
    return item.id
  })
}

export function deleteUnit(id) {
  return transaction(state => {
    const target = state.units.find(u => u.id === id)
    ensure(target && id >= 3, 'Reparto locale non disponibile.')
    // I presidi e gli enti sono condivisi. Le schede appartengono al reparto.
    state.units = state.units.filter(u => u.id !== id)
  })
}

export function remember(id, step) {
  return transaction(state => {
    state.units.find(u => u.id === id).step = step
  })
}

export function addEntity(name, geography) {
  return transaction(state => {
    ensure(key(name), 'Indica la denominazione.')
    ensure(!catalog.some(e => key(e.name) === key(name)),
      'Ente già presente. Usa la ricerca.')
    const id = 'locale-' + (state.localEntities.length + 1)
    state.localEntities.push({ id, name, local: true, ...geography })
    return id
  })
}

// Una revisione completa permette di ricostruire nomi e stati precedenti.
export function saveProfiles(id, rows) {
  return transaction(state => {
    const item = state.units.find(u => u.id === id)
    const names = new Set()
    const profiles = rows.filter(r => r.active || r.saved)
    for (const row of profiles) {
      const name = key(row.name)
      ensure(name, 'Inserisci un nome per ogni qualifica.')
      ensure(!names.has(name), 'Qualifica duplicata. Controlla anche le inattive.')
      names.add(name)
    }
    const previous = item.profiles || []
    ensure(previous.every(p => profiles.some(r => r.id === p.id)),
      'Disattiva le qualifiche già salvate per conservarne lo storico.')
    item.profiles = profiles.map(({id, name, active}) => ({id, name, active}))
    item.profileHistory ??= []
    item.profileHistory.push({
      date: new Date().toISOString(), profiles: item.profiles
    })
    item.step = 2
  })
}

// Leggi le sedi della prova senza cambiare l'archivio attivo del portale.
export async function trialSnapshot() {
  const name = 'TurniMano-prova-30'
  const { sample } = await import('./trial.js')
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(name, 1)
    open.onupgradeneeded = () => open.result.createObjectStore('local')
    open.onerror = open.onblocked = () => reject(new Error('Prova non disponibile'))
    open.onsuccess = () => {
      const connection = open.result
      const read = connection.transaction('local').objectStore('local').get('state')
      connection.close()
      read.onsuccess = () => resolve(read.result || sample(30))
      read.onerror = () => reject(read.error)
    }
  })
}
